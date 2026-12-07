import {
  AuthSession,
  AuthUser,
  InviteUserInput,
  StoredUserRecord,
  UpdateUserInput,
} from '../types/auth';
import {
  DEFAULT_ENTITIES_BY_ROLE,
  DEFAULT_FEATURES_BY_ROLE,
  normalizeEntityPatterns,
  sanitizeFeaturesForRole,
} from '../utils/rbac';

const USERS_STORAGE_KEY = 'hjot_rbac_users_v1';
const SESSION_STORAGE_KEY = 'hjot_rbac_session_v1';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const PBKDF2_ITERATIONS = 100_000;

export interface AuthUserStoreAdapter {
  hasAnyUsers(): Promise<boolean>;
  listUsers(): Promise<AuthUser[]>;
  getUserByEmail(email: string): Promise<AuthUser | null>;
  registerFirstAdmin(email: string, name: string, password: string): Promise<AuthUser>;
  inviteUser(input: InviteUserInput): Promise<AuthUser>;
  activateInvitedUser(email: string, name: string, password: string): Promise<AuthUser>;
  authenticate(email: string, password: string): Promise<AuthUser>;
  updateUser(userId: string, patch: UpdateUserInput): Promise<AuthUser>;
  deleteUser(userId: string): Promise<void>;
  createSession(user: AuthUser): Promise<AuthSession>;
  restoreSession(): Promise<AuthUser | null>;
  clearSession(): Promise<void>;
  exportBackupJson(): Promise<string>;
  importBackupJson(rawJson: string): Promise<AuthUser[]>;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function stripPasswordHash(record: StoredUserRecord): AuthUser {
  const {passwordHash: _omit, ...user} = record;
  return user;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function hashPassword(password: string): Promise<string> {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const saltHex = bytesToHex(salt);

  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoder = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      encoder.encode(password),
      'PBKDF2',
      false,
      ['deriveBits'],
    );
    const derived = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt,
        iterations: PBKDF2_ITERATIONS,
        hash: 'SHA-256',
      },
      keyMaterial,
      256,
    );
    return `pbkdf2$${PBKDF2_ITERATIONS}$${saltHex}$${bytesToHex(new Uint8Array(derived))}`;
  }

  throw new Error('Secure Web Crypto API is required for credential hashing.');
}

async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2') {
    return false;
  }
  const iterations = Number(parts[1]);
  const saltHex = parts[2];
  const expectedHex = parts[3];
  if (!Number.isFinite(iterations) || iterations < 1000 || !saltHex || !expectedHex) {
    return false;
  }

  const salt = hexToBytes(saltHex);
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const derived = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: salt as unknown as BufferSource,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    256,
  );
  const actualHex = bytesToHex(new Uint8Array(derived));
  return constantTimeEqual(actualHex, expectedHex);
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

function readUserRecords(): StoredUserRecord[] {
  try {
    const raw = window.localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredUserRecord[]) : [];
  } catch {
    return [];
  }
}

function writeUserRecords(records: StoredUserRecord[]): void {
  window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(records));
}

export class LocalStorageAuthStore implements AuthUserStoreAdapter {
  public async hasAnyUsers(): Promise<boolean> {
    return readUserRecords().length > 0;
  }

  public async listUsers(): Promise<AuthUser[]> {
    return readUserRecords().map(stripPasswordHash);
  }

  public async getUserByEmail(email: string): Promise<AuthUser | null> {
    const normalized = normalizeEmail(email);
    const match = readUserRecords().find((u) => u.email === normalized);
    return match ? stripPasswordHash(match) : null;
  }

  public async registerFirstAdmin(
    email: string,
    name: string,
    password: string,
  ): Promise<AuthUser> {
    const records = readUserRecords();
    if (records.length > 0) {
      throw new Error('Initial Super Admin setup is already complete.');
    }

    const normalizedEmail = normalizeEmail(email);
    if (!isValidEmail(normalizedEmail)) {
      throw new Error('Enter a valid email address.');
    }
    if (password.length < 8) {
      throw new Error('Password must be at least 8 characters long.');
    }

    const now = new Date().toISOString();
    const passwordHash = await hashPassword(password);
    const adminRecord: StoredUserRecord = {
      id: generateId(),
      email: normalizedEmail,
      name: name.trim() || normalizedEmail.split('@')[0],
      role: 'admin',
      status: 'active',
      features: {...DEFAULT_FEATURES_BY_ROLE.admin},
      allowedEntities: [...DEFAULT_ENTITIES_BY_ROLE.admin],
      passwordHash,
      createdAt: now,
      updatedAt: now,
    };

    writeUserRecords([adminRecord]);
    return stripPasswordHash(adminRecord);
  }

  public async inviteUser(input: InviteUserInput): Promise<AuthUser> {
    const normalizedEmail = normalizeEmail(input.email);
    if (!isValidEmail(normalizedEmail)) {
      throw new Error('Enter a valid email address.');
    }

    const records = readUserRecords();
    if (records.some((u) => u.email === normalizedEmail)) {
      throw new Error('A user with this email address already exists.');
    }

    const now = new Date().toISOString();
    const role = input.role;
    const record: StoredUserRecord = {
      id: generateId(),
      email: normalizedEmail,
      name: input.name.trim() || normalizedEmail.split('@')[0],
      role,
      status: 'invited',
      features: sanitizeFeaturesForRole(role, input.features),
      allowedEntities:
        role === 'admin'
          ? ['*']
          : normalizeEntityPatterns(
              input.allowedEntities.length > 0
                ? input.allowedEntities
                : DEFAULT_ENTITIES_BY_ROLE[role],
            ),
      passwordHash: null,
      createdAt: now,
      updatedAt: now,
    };

    writeUserRecords([...records, record]);
    return stripPasswordHash(record);
  }

  public async activateInvitedUser(
    email: string,
    name: string,
    password: string,
  ): Promise<AuthUser> {
    const normalizedEmail = normalizeEmail(email);
    if (!isValidEmail(normalizedEmail)) {
      throw new Error('Enter a valid email address.');
    }
    if (password.length < 8) {
      throw new Error('Password must be at least 8 characters long.');
    }

    const records = readUserRecords();
    const index = records.findIndex((u) => u.email === normalizedEmail);
    if (index === -1) {
      throw new Error(
        'This email is not pre-registered. Ask an Admin to invite your email address first.',
      );
    }

    const existing = records[index];
    if (existing.status === 'revoked') {
      throw new Error('Access for this email has been revoked by an Admin.');
    }
    if (existing.status === 'active' && existing.passwordHash) {
      throw new Error('Account is already active. Please sign in with your password.');
    }

    const passwordHash = await hashPassword(password);
    const updated: StoredUserRecord = {
      ...existing,
      name: name.trim() || existing.name,
      status: 'active',
      passwordHash,
      updatedAt: new Date().toISOString(),
    };

    records[index] = updated;
    writeUserRecords(records);
    return stripPasswordHash(updated);
  }

  public async authenticate(email: string, password: string): Promise<AuthUser> {
    const normalizedEmail = normalizeEmail(email);
    if (!isValidEmail(normalizedEmail) || !password) {
      throw new Error('Invalid email address or password.');
    }

    const records = readUserRecords();
    const match = records.find((u) => u.email === normalizedEmail);
    if (!match) {
      throw new Error('Invalid email address or password.');
    }

    if (match.status === 'revoked') {
      throw new Error('Access for this account has been revoked by an Administrator.');
    }

    if (match.status === 'invited' || !match.passwordHash) {
      throw new Error(
        'Your email is invited! Switch to the "Activate Account" tab to set your password.',
      );
    }

    const valid = await verifyPassword(password, match.passwordHash);
    if (!valid) {
      throw new Error('Invalid email address or password.');
    }

    return stripPasswordHash(match);
  }

  public async updateUser(userId: string, patch: UpdateUserInput): Promise<AuthUser> {
    const records = readUserRecords();
    const index = records.findIndex((u) => u.id === userId);
    if (index === -1) {
      throw new Error('User not found.');
    }

    const existing = records[index];
    const nextRole = patch.role ?? existing.role;
    const nextStatus = patch.status ?? existing.status;

    // Safeguard: never leave the system without at least one active Admin
    const activeAdmins = records.filter((u) => u.role === 'admin' && u.status === 'active');
    const isLastActiveAdmin =
      existing.role === 'admin' && existing.status === 'active' && activeAdmins.length <= 1;
    if (isLastActiveAdmin && (nextRole !== 'admin' || nextStatus !== 'active')) {
      throw new Error('Cannot demote or revoke the last active Super Admin.');
    }

    const nextFeatures = sanitizeFeaturesForRole(nextRole, patch.features ?? existing.features);
    const nextAllowedEntities =
      nextRole === 'admin'
        ? ['*']
        : patch.allowedEntities !== undefined
          ? normalizeEntityPatterns(patch.allowedEntities)
          : existing.allowedEntities;

    const updated: StoredUserRecord = {
      ...existing,
      name: patch.name !== undefined ? patch.name.trim() || existing.name : existing.name,
      role: nextRole,
      status: nextStatus,
      features: nextFeatures,
      allowedEntities: nextAllowedEntities,
      updatedAt: new Date().toISOString(),
    };

    records[index] = updated;
    writeUserRecords(records);
    return stripPasswordHash(updated);
  }

  public async deleteUser(userId: string): Promise<void> {
    const records = readUserRecords();
    const target = records.find((u) => u.id === userId);
    if (!target) return;

    const activeAdmins = records.filter((u) => u.role === 'admin' && u.status === 'active');
    if (target.role === 'admin' && target.status === 'active' && activeAdmins.length <= 1) {
      throw new Error('Cannot remove the last active Super Admin.');
    }

    writeUserRecords(records.filter((u) => u.id !== userId));
  }

  public async createSession(user: AuthUser): Promise<AuthSession> {
    const now = Date.now();
    const session: AuthSession = {
      sessionId: generateId(),
      userId: user.id,
      email: user.email,
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + SESSION_TTL_MS).toISOString(),
    };
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    return session;
  }

  public async restoreSession(): Promise<AuthUser | null> {
    try {
      const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return null;
      const session = JSON.parse(raw) as Partial<AuthSession>;
      if (!session.userId || !session.expiresAt) {
        await this.clearSession();
        return null;
      }
      if (new Date(session.expiresAt).getTime() <= Date.now()) {
        await this.clearSession();
        return null;
      }

      const records = readUserRecords();
      const match = records.find((u) => u.id === session.userId);
      if (!match || match.status !== 'active') {
        await this.clearSession();
        return null;
      }
      return stripPasswordHash(match);
    } catch {
      await this.clearSession();
      return null;
    }
  }

  public async clearSession(): Promise<void> {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
  }

  public async exportBackupJson(): Promise<string> {
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      users: readUserRecords(),
    };
    return JSON.stringify(payload, null, 2);
  }

  public async importBackupJson(rawJson: string): Promise<AuthUser[]> {
    let parsed: unknown;
    try {
      parsed = JSON.parse(rawJson);
    } catch {
      throw new Error('Invalid JSON backup file.');
    }

    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !('users' in parsed) ||
      !Array.isArray((parsed as {users: unknown}).users)
    ) {
      throw new Error('Backup JSON must contain a valid users array.');
    }

    const incoming = (parsed as {users: unknown[]}).users;
    const validRecords: StoredUserRecord[] = [];
    for (const item of incoming) {
      if (!item || typeof item !== 'object') {
        throw new Error('Backup contains malformed user records.');
      }
      const u = item as Partial<StoredUserRecord>;
      if (
        typeof u.id !== 'string' ||
        typeof u.email !== 'string' ||
        !isValidEmail(normalizeEmail(u.email)) ||
        (u.role !== 'admin' && u.role !== 'member' && u.role !== 'viewer')
      ) {
        throw new Error('Backup contains invalid user fields or roles.');
      }

      const role = u.role;
      validRecords.push({
        id: u.id,
        email: normalizeEmail(u.email),
        name: typeof u.name === 'string' && u.name.trim() ? u.name.trim() : normalizeEmail(u.email),
        role,
        status:
          u.status === 'active' || u.status === 'invited' || u.status === 'revoked'
            ? u.status
            : 'invited',
        features: sanitizeFeaturesForRole(role, u.features ?? {}),
        allowedEntities:
          role === 'admin'
            ? ['*']
            : normalizeEntityPatterns(Array.isArray(u.allowedEntities) ? u.allowedEntities : []),
        passwordHash: typeof u.passwordHash === 'string' ? u.passwordHash : null,
        createdAt: typeof u.createdAt === 'string' ? u.createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }

    if (!validRecords.some((u) => u.role === 'admin' && u.status === 'active')) {
      throw new Error('Backup must include at least one active Super Admin account.');
    }

    writeUserRecords(validRecords);
    return validRecords.map(stripPasswordHash);
  }
}

export const authStore: AuthUserStoreAdapter = new LocalStorageAuthStore();
