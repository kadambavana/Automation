import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import express from 'express';
import type {Request, Response} from 'express';
import nodemailer from 'nodemailer';
import {CONTACT_INFO} from './src/data/content.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const ALLOWED_PROPERTY_TYPES = new Set(['Apartment', 'Villa', 'Commercial']);
const ALLOWED_PROJECT_STAGES = new Set(['New Construction', 'Renovation', 'Existing Home']);

// Simple in-memory rate limiting per IP for public quote submissions
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 15;
const ipSubmissionLog = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const history = (ipSubmissionLog.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (history.length >= RATE_MAX_REQUESTS) {
    ipSubmissionLog.set(ip, history);
    return true;
  }
  history.push(now);
  ipSubmissionLog.set(ip, history);
  return false;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function normalizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim().slice(0, maxLen);
}

function cleanEnvValue(value: string | undefined): string {
  if (!value) {
    return '';
  }
  const trimmed = value.trim().replace(/^["']|["']$/g, '').trim();
  if (!trimmed || trimmed.startsWith('MY_')) {
    return '';
  }
  return trimmed;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({limit: '32kb'}));

  app.post('/api/enquiry', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        ok: false,
        error: 'Too many quote submissions from this connection. Please try again shortly.',
      });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const name = normalizeString(body.name, 120);
    const phone = normalizeString(body.phone, 30);
    const email = normalizeString(body.email, 160);
    const cityArea = normalizeString(body.cityArea, 160);
    const propertyType = normalizeString(body.propertyType, 40);
    const projectStage = normalizeString(body.projectStage, 40);
    const budgetRange = normalizeString(body.budgetRange, 80);
    const projectNotes = normalizeString(body.projectNotes, 2000);

    const rawInterests = Array.isArray(body.selectedInterests) ? body.selectedInterests : [];
    const selectedInterests = rawInterests
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim().slice(0, 120))
      .filter(Boolean)
      .slice(0, 25);

    if (name.length < 2) {
      res.status(400).json({ok: false, error: 'Please provide your full name.'});
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      res.status(400).json({ok: false, error: 'Please provide a valid 10-digit phone number.'});
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ok: false, error: 'Please provide a valid email address.'});
      return;
    }
    if (cityArea.length < 2) {
      res.status(400).json({ok: false, error: 'Please specify your Bengaluru area or city.'});
      return;
    }

    const safePropertyType = ALLOWED_PROPERTY_TYPES.has(propertyType)
      ? propertyType
      : 'Apartment';
    const safeProjectStage = ALLOWED_PROJECT_STAGES.has(projectStage)
      ? projectStage
      : 'Existing Home';

    const now = new Date();
    const submittedAtIst = `${now.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'full',
      timeStyle: 'short',
    })} IST`;
    const submittedAtIso = now.toISOString();
    const referenceId = `HJOT-BLR-${crypto.randomInt(1000, 10000)}`;

    // Always send strictly to the authoritative contact email defined on the server
    const recipientEmail = CONTACT_INFO.email.trim();
    const safeSubjectName = stripHeaderBreaks(name);
    const subject = `New Quote Request (${referenceId}) — ${safeSubjectName}`;

    const interestsText =
      selectedInterests.length > 0 ? selectedInterests.join(', ') : 'General Consultation';

    const textBody = [
      `hjot Home Automation — New Quote Request`,
      `==================================================`,
      `Reference ID: ${referenceId}`,
      `Submitted Date: ${submittedAtIst}`,
      `ISO Timestamp: ${submittedAtIso}`,
      ``,
      `Client Details`,
      `--------------`,
      `Name: ${name}`,
      `Phone / WhatsApp: ${phone}`,
      `Email: ${email}`,
      `City / Area: ${cityArea}`,
      ``,
      `Project Details`,
      `---------------`,
      `Property Type: ${safePropertyType}`,
      `Project Stage: ${safeProjectStage}`,
      `Budget Range: ${budgetRange || 'Not specified'}`,
      `Interested Products / Services: ${interestsText}`,
      ``,
      `Project Notes`,
      `-------------`,
      projectNotes || 'None provided',
    ].join('\n');

    const htmlBody = `
      <div style="font-family: Arial, sans-serif; color: #111827; max-width: 640px; margin: 0 auto;">
        <h2 style="margin-bottom: 4px;">New Quote Request — hjot Bengaluru</h2>
        <p style="color: #4B5563; margin-top: 0;">
          <strong>Reference ID:</strong> ${escapeHtml(referenceId)}<br />
          <strong>Submitted Date:</strong> ${escapeHtml(submittedAtIst)}
        </p>
        <table style="width: 100%; border-collapse: collapse; margin-top: 16px;">
          <tbody>
            <tr><td style="padding: 8px; border: 1px solid #E5E7EB;"><strong>Name</strong></td><td style="padding: 8px; border: 1px solid #E5E7EB;">${escapeHtml(name)}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #E5E7EB;"><strong>Phone / WhatsApp</strong></td><td style="padding: 8px; border: 1px solid #E5E7EB;">${escapeHtml(phone)}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #E5E7EB;"><strong>Email</strong></td><td style="padding: 8px; border: 1px solid #E5E7EB;">${escapeHtml(email)}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #E5E7EB;"><strong>City / Area</strong></td><td style="padding: 8px; border: 1px solid #E5E7EB;">${escapeHtml(cityArea)}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #E5E7EB;"><strong>Property Type</strong></td><td style="padding: 8px; border: 1px solid #E5E7EB;">${escapeHtml(safePropertyType)}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #E5E7EB;"><strong>Project Stage</strong></td><td style="padding: 8px; border: 1px solid #E5E7EB;">${escapeHtml(safeProjectStage)}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #E5E7EB;"><strong>Budget Range</strong></td><td style="padding: 8px; border: 1px solid #E5E7EB;">${escapeHtml(budgetRange || 'Not specified')}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #E5E7EB;"><strong>Interested Scope</strong></td><td style="padding: 8px; border: 1px solid #E5E7EB;">${escapeHtml(interestsText)}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #E5E7EB;"><strong>Project Notes</strong></td><td style="padding: 8px; border: 1px solid #E5E7EB;">${escapeHtml(projectNotes || 'None provided')}</td></tr>
          </tbody>
        </table>
      </div>
    `;

    // Send email using Nodemailer with Gmail + App Password
    const gmailUser =
      cleanEnvValue(process.env.GMAIL_USER) ||
      cleanEnvValue(process.env.SMTP_USER) ||
      recipientEmail;
    const gmailAppPassword = (
      cleanEnvValue(process.env.GMAIL_APP_PASSWORD) ||
      cleanEnvValue(process.env.SMTP_PASS)
    ).replace(/\s+/g, '');

    if (gmailUser && gmailAppPassword) {
      const sendViaPort = async (port: number) => {
        const transporter = nodemailer.createTransport({
          host: 'smtp.gmail.com',
          port,
          secure: port === 465,
          requireTLS: port === 587,
          connectionTimeout: 8000,
          greetingTimeout: 8000,
          socketTimeout: 10000,
          auth: {
            user: gmailUser,
            pass: gmailAppPassword,
          },
        });

        await transporter.sendMail({
          from: `hjot Home Automation <${gmailUser}>`,
          to: recipientEmail,
          replyTo: stripHeaderBreaks(email),
          subject,
          text: textBody,
          html: htmlBody,
        });
      };

      try {
        try {
          await sendViaPort(465);
        } catch (firstErr) {
          const code = (firstErr as {code?: string})?.code;
          // If auth failed on 465, don't retry 587 with the same credentials; otherwise try 587 STARTTLS
          if (code === 'EAUTH') {
            throw firstErr;
          }
          await sendViaPort(587);
        }

        res.json({
          ok: true,
          referenceId,
          submittedAt: submittedAtIst,
          submittedAtIso,
          recipientEmail,
          emailed: true,
        });
        return;
      } catch (err) {
        const mailErr = err as {
          code?: string;
          responseCode?: number;
          message?: string;
        };
        const safeCode = mailErr?.code || 'UNKNOWN';
        const safeResponseCode = mailErr?.responseCode || null;
        console.error(
          `Failed to send Gmail quote email for ${referenceId}:`,
          safeCode,
          safeResponseCode,
          mailErr?.message || 'Unknown error',
        );
        const reason =
          safeResponseCode === 534 || safeResponseCode === 535 || safeCode === 'EAUTH'
            ? 'gmail_app_password_required'
            : 'gmail_delivery_failed';
        res.json({
          ok: true,
          referenceId,
          submittedAt: submittedAtIst,
          submittedAtIso,
          recipientEmail,
          emailed: false,
          reason,
        });
        return;
      }
    }

    res.json({
      ok: true,
      referenceId,
      submittedAt: submittedAtIst,
      submittedAtIso,
      recipientEmail,
      emailed: false,
      reason: 'gmail_app_password_not_configured',
    });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  } else {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
