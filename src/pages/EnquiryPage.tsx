import {FormEvent, useState} from 'react';
import {Check, CheckCircle2, Copy, Mail, RotateCcw} from 'lucide-react';
import {BENGALURU_AREAS, CONTACT_INFO} from '../data/content';

interface EnquiryPageProps {
  preselectedItems: string[];
  onClearPreselected: () => void;
  onNotify?: (toast: {title: string; description: string}) => void;
}

const PROPERTY_TYPES = ['Apartment', 'Villa', 'Commercial'] as const;
const PROJECT_STAGES = ['New Construction', 'Renovation', 'Existing Home'] as const;
const BUDGET_RANGES = [
  '1 BHK - ₹49,000',
  '2 BHK - ₹59000',
  '3 BHK - ₹69000',
  '4 BHK - ₹89000',
];

const INTEREST_OPTIONS = [
  '1BHK -11 lights,3 Fans,1 exhaust fan,1 AC,1 Geyser,1 remote,1 chimney,1 outdoor camera,1 water tank auto fill,1 router  ',
  '2BHK -14 lights,4 Fans,2 exhaust fan,2 AC,2 Geyser,1 remote,1 chimney,1 outdoor camera,1 water tank auto fill,1 router ',
  '3BHK -17 lights,5 Fans,3 exhaust fan,3 AC,3 Geyser,1 remote,1 chimney,1 outdoor camera,1 water tank auto fill,1 router',
  '4BHK -20 lights,6 Fans,4 exhaust fan,4 AC,4 Geyser,1 remote,1 chimney,1 outdoor camera,1 water tank auto fill,1 router',
  
];

interface FormErrors {
  name?: string;
  phone?: string;
  email?: string;
  cityArea?: string;
}

interface SubmissionResult {
  referenceId: string;
  submittedAt: string;
  recipientEmail: string;
  emailed: boolean;
}

export function EnquiryPage({
  preselectedItems,
  onClearPreselected,
  onNotify,
}: EnquiryPageProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [cityArea, setCityArea] = useState('');
  const [propertyType, setPropertyType] = useState<(typeof PROPERTY_TYPES)[number]>('Apartment');
  const [projectStage, setProjectStage] = useState<(typeof PROJECT_STAGES)[number]>('Existing Home');
  const [selectedInterests, setSelectedInterests] = useState<string[]>(() => {
    if (preselectedItems.length > 0) {
      return [...preselectedItems];
    }
    return ['Smart Switches & Lighting Control'];
  });
  const [budgetRange, setBudgetRange] = useState(BUDGET_RANGES[1]);
  const [projectNotes, setProjectNotes] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<SubmissionResult | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const toggleInterest = (label: string) => {
    setSelectedInterests((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label],
    );
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (name.trim().length < 2) {
      next.name = 'Please enter your full name.';
    }
    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length < 10) {
      next.phone = 'Enter a valid 10-digit phone or WhatsApp number.';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      next.email = 'Enter a valid email address for your quote PDF.';
    }
    if (cityArea.trim().length < 2) {
      next.cityArea = 'Specify your Bengaluru locality or area.';
    }
    return next;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) {
      return;
    }

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmitError(null);
      return;
    }

    setErrors({});
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/enquiry', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          cityArea: cityArea.trim(),
          propertyType,
          projectStage,
          selectedInterests,
          budgetRange,
          projectNotes: projectNotes.trim(),
        }),
      });

      const data = (await response.json().catch(() => null)) as
        | {
            ok?: boolean;
            referenceId?: string;
            submittedAt?: string;
            recipientEmail?: string;
            emailed?: boolean;
            error?: string;
          }
        | null;

      if (!response.ok && data?.error) {
        setSubmitError(data.error);
        return;
      }

      if (response.ok && data?.ok && data.referenceId) {
        const resolvedAt =
          data.submittedAt ||
          `${new Date().toLocaleString('en-IN', {
            timeZone: 'Asia/Kolkata',
            dateStyle: 'full',
            timeStyle: 'short',
          })} IST`;
        const resolvedRecipient = data.recipientEmail || CONTACT_INFO.email;
        const resolvedEmailed = Boolean(data.emailed);

        setSubmissionResult({
          referenceId: data.referenceId,
          submittedAt: resolvedAt,
          recipientEmail: resolvedRecipient,
          emailed: resolvedEmailed,
        });
        onNotify?.({
          title: 'Quote request submitted',
          description: resolvedEmailed
            ? `Ref ${data.referenceId} · Emailed to ${resolvedRecipient}`
            : `Ref ${data.referenceId} · Saved for ${resolvedRecipient}`,
        });
        window.scrollTo({top: 0, behavior: 'smooth'});
        return;
      }

      // Fallback when backend returns non-JSON (e.g., static preview host)
      const fallbackDate = `${new Date().toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        dateStyle: 'full',
        timeStyle: 'short',
      })} IST`;
      const fallbackRef = `HJOT-BLR-${Math.floor(1000 + Math.random() * 9000)}`;
      setSubmissionResult({
        referenceId: fallbackRef,
        submittedAt: fallbackDate,
        recipientEmail: CONTACT_INFO.email,
        emailed: false,
      });
      onNotify?.({
        title: 'Quote request submitted',
        description: `Ref ${fallbackRef} · Ready to email to ${CONTACT_INFO.email}`,
      });
      window.scrollTo({top: 0, behavior: 'smooth'});
    } catch {
      const fallbackDate = `${new Date().toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        dateStyle: 'full',
        timeStyle: 'short',
      })} IST`;
      const fallbackRef = `HJOT-BLR-${Math.floor(1000 + Math.random() * 9000)}`;
      setSubmissionResult({
        referenceId: fallbackRef,
        submittedAt: fallbackDate,
        recipientEmail: CONTACT_INFO.email,
        emailed: false,
      });
      onNotify?.({
        title: 'Quote request submitted',
        description: `Ref ${fallbackRef} · Ready to email to ${CONTACT_INFO.email}`,
      });
      window.scrollTo({top: 0, behavior: 'smooth'});
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmissionResult(null);
    setSubmitError(null);
    setCopiedSummary(false);
    setName('');
    setPhone('');
    setEmail('');
    setCityArea('');
    setProjectNotes('');
    setSelectedInterests(['Smart Switches & Lighting Control']);
    onClearPreselected();
  };

  if (submissionResult) {
    const scopeText =
      selectedInterests.length > 0 ? selectedInterests.join(', ') : 'General Consultation';
    const formattedEmailBody = [
      `Reference ID: ${submissionResult.referenceId}`,
      `Submission Date: ${submissionResult.submittedAt}`,
      ``,
      `Name: ${name}`,
      `Phone / WhatsApp: ${phone}`,
      `Email: ${email}`,
      `City / Area: ${cityArea}`,
      `Property Type: ${propertyType}`,
      `Project Stage: ${projectStage}`,
      `Budget Range: ${budgetRange}`,
      `Interested Products / Services: ${scopeText}`,
      `Project Notes: ${projectNotes || 'None provided'}`,
    ].join('\n');

    const mailtoHref = `mailto:${encodeURIComponent(
      submissionResult.recipientEmail,
    )}?subject=${encodeURIComponent(
      `New Quote Request (${submissionResult.referenceId}) — ${name}`,
    )}&body=${encodeURIComponent(formattedEmailBody)}`;

    const handleCopySummary = () => {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(formattedEmailBody).catch(() => {});
      }
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    };

    return (
      <div className="py-14 lg:py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-[#13151A] border border-white/[0.1] p-8 sm:p-10 space-y-6">
            <div className="flex items-start gap-4">
              <CheckCircle2 className="w-8 h-8 text-[#E5A93C] shrink-0 mt-0.5" />
              <div className="space-y-2">
                <p className="font-mono text-xs text-[#E5A93C] tabular-nums">
                  Reference ID: {submissionResult.referenceId} · {submissionResult.submittedAt}
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F4F4F0]">
                  Consultation request received.
                </h1>
                {submissionResult.emailed ? (
                  <p className="text-sm sm:text-base text-[#A1A6B0] leading-relaxed">
                    Thank you, <span className="text-[#F4F4F0] font-medium">{name}</span>. Your
                    quote data and submission date have been emailed to{' '}
                    <span className="text-[#F4F4F0] font-medium">
                      {submissionResult.recipientEmail}
                    </span>
                    . A Bengaluru systems engineer will reach out on{' '}
                    <span className="text-[#F4F4F0] font-medium tabular-nums">{phone}</span> within
                    4 business hours.
                  </p>
                ) : (
                  <p className="text-sm sm:text-base text-[#A1A6B0] leading-relaxed">
                    Thank you, <span className="text-[#F4F4F0] font-medium">{name}</span>. Your
                    quote request is prepared for{' '}
                    <span className="text-[#F4F4F0] font-medium">
                      {submissionResult.recipientEmail}
                    </span>
                    . Click &ldquo;Email Quote Data&rdquo; below to send the formatted request via
                    your mail app (or configure your Gmail App Password in Secrets for automatic
                    dispatch).
                  </p>
                )}
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#0B0C0E] border border-white/[0.08] grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-[#8E94A0]">Submission Date</p>
                <p className="text-[#F4F4F0] font-medium mt-0.5 tabular-nums">
                  {submissionResult.submittedAt}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#8E94A0]">Recipient Contact Email</p>
                <p className="text-[#F4F4F0] font-medium mt-0.5">
                  {submissionResult.recipientEmail}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#8E94A0]">Locality &amp; Property</p>
                <p className="text-[#F4F4F0] font-medium mt-0.5">
                  {cityArea} · {propertyType} ({projectStage})
                </p>
              </div>
              <div>
                <p className="text-xs text-[#8E94A0]">Target Budget</p>
                <p className="text-[#F4F4F0] font-medium mt-0.5 tabular-nums">{budgetRange}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-[#8E94A0]">Selected Scope</p>
                <p className="text-[#D0D3DA] mt-0.5">
                  {selectedInterests.length > 0
                    ? selectedInterests.join(' · ')
                    : 'General Consultation'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {!submissionResult.emailed && (
                <a
                  href={mailtoHref}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#0B0C0E] bg-[#E5A93C] hover:bg-[#EEB955] rounded-lg transition-colors whitespace-nowrap"
                >
                  <Mail className="w-4 h-4" />
                  Email Quote Data to {submissionResult.recipientEmail}
                </a>
              )}
              <a
                href={CONTACT_INFO.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`px-5 py-3 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  submissionResult.emailed
                    ? 'text-[#0B0C0E] bg-[#E5A93C] hover:bg-[#EEB955]'
                    : 'text-[#F4F4F0] border border-white/15 hover:border-white/30'
                }`}
              >
                Share Floor Plan on WhatsApp
              </a>
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-[#F4F4F0] border border-white/15 hover:border-white/30 rounded-lg transition-colors cursor-pointer"
              >
                {copiedSummary ? <Check className="w-4 h-4 text-[#E5A93C]" /> : <Copy className="w-4 h-4" />}
                {copiedSummary ? 'Copied' : 'Copy Details'}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#F4F4F0] border border-white/15 hover:border-white/30 rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Submit Another Enquiry
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Context Column */}
          <div className="lg:col-span-4 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-medium uppercase tracking-wider text-[#E5A93C]">
                Quote &amp; Consultation
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F0] text-balance">
                Request a tailored smart home estimate.
              </h1>
              <p className="text-sm sm:text-base text-[#A1A6B0] leading-relaxed">
                Tell us about your Bengaluru home and project stage. We prepare a transparent,
                room-by-room hardware and installation estimate—no obligation.
              </p>
            </div>

            {preselectedItems.length > 0 && (
              <div className="p-4 rounded-xl bg-[#13151A] border border-[#E5A93C]/40 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-[#E5A93C]">Pre-selected from Catalog</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedInterests((prev) =>
                        prev.filter((item) => !preselectedItems.includes(item)),
                      );
                      onClearPreselected();
                    }}
                    className="text-xs text-[#8E94A0] hover:text-[#F4F4F0] cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
                <p className="text-xs text-[#D0D3DA] leading-relaxed">
                  {preselectedItems.join(' · ')}
                </p>
              </div>
            )}

            <div className="p-6 rounded-xl bg-[#13151A] border border-white/[0.08] space-y-4">
              <h2 className="font-display text-base font-semibold text-[#F4F4F0]">
                What happens next?
              </h2>
              <div className="space-y-3 text-sm text-[#A1A6B0]">
                <p>
                  <span className="font-mono text-[#E5A93C] mr-2">01.</span>
                  Same-day call from a Bengaluru engineer to understand your rooms and switches.
                </p>
                <p>
                  <span className="font-mono text-[#E5A93C] mr-2">02.</span>
                  Complimentary site audit  review within 48 hours.
                </p>
                <p>
                  <span className="font-mono text-[#E5A93C] mr-2">03.</span>
                  Itemized quote in INR with hardware, wiring, and 1-year warranty breakdown.
                </p>
              </div>
            </div>
          </div>

          {/* Right Form Column */}
          <div className="lg:col-span-8">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl bg-[#13151A] border border-white/[0.08] p-6 sm:p-10 space-y-7"
            >
              {/* Contact Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label htmlFor="enq-name" className="block text-sm font-medium text-[#D0D3DA]">
                    Full Name <span className="text-[#E5A93C]">*</span>
                  </label>
                  <input
                    id="enq-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Karthik Subramanian"
                    className={`w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#0B0C0E] border text-[#F4F4F0] placeholder:text-[#6E7480] focus:outline-none focus:border-[#E5A93C] ${
                      errors.name ? 'border-red-500' : 'border-white/12'
                    }`}
                  />
                  {errors.name && (
                    <p className="text-xs text-red-400" role="alert">
                      Error: {errors.name}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="enq-phone" className="block text-sm font-medium text-[#D0D3DA]">
                    Phone / WhatsApp <span className="text-[#E5A93C]">*</span>
                  </label>
                  <input
                    id="enq-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 9741492962"
                    className={`w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#0B0C0E] border text-[#F4F4F0] placeholder:text-[#6E7480] focus:outline-none focus:border-[#E5A93C] tabular-nums ${
                      errors.phone ? 'border-red-500' : 'border-white/12'
                    }`}
                  />
                  {errors.phone && (
                    <p className="text-xs text-red-400" role="alert">
                      Error: {errors.phone}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="enq-email" className="block text-sm font-medium text-[#D0D3DA]">
                    Email Address <span className="text-[#E5A93C]">*</span>
                  </label>
                  <input
                    id="enq-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={`w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#0B0C0E] border text-[#F4F4F0] placeholder:text-[#6E7480] focus:outline-none focus:border-[#E5A93C] ${
                      errors.email ? 'border-red-500' : 'border-white/12'
                    }`}
                  />
                  {errors.email && (
                    <p className="text-xs text-red-400" role="alert">
                      Error: {errors.email}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="enq-city" className="block text-sm font-medium text-[#D0D3DA]">
                    City / Bengaluru Area <span className="text-[#E5A93C]">*</span>
                  </label>
                  <input
                    id="enq-city"
                    type="text"
                    list="bengaluru-areas"
                    required
                    value={cityArea}
                    onChange={(e) => setCityArea(e.target.value)}
                    placeholder="e.g. Indiranagar, Whitefield, HSR..."
                    className={`w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#0B0C0E] border text-[#F4F4F0] placeholder:text-[#6E7480] focus:outline-none focus:border-[#E5A93C] ${
                      errors.cityArea ? 'border-red-500' : 'border-white/12'
                    }`}
                  />
                  <datalist id="bengaluru-areas">
                    {BENGALURU_AREAS.map((area) => (
                      <option key={area} value={`${area}, Bengaluru`} />
                    ))}
                  </datalist>
                  {errors.cityArea && (
                    <p className="text-xs text-red-400" role="alert">
                      Error: {errors.cityArea}
                    </p>
                  )}
                </div>
              </div>

              {/* Property Type & Project Stage */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-white/[0.06]">
                <fieldset className="space-y-2.5">
                  <legend className="text-sm font-medium text-[#D0D3DA]">Property Type</legend>
                  <div className="grid grid-cols-3 gap-2">
                    {PROPERTY_TYPES.map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setPropertyType(type)}
                        className={`py-2.5 px-3 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                          propertyType === type
                            ? 'bg-[#E5A93C] text-[#0B0C0E] border-[#E5A93C] font-semibold'
                            : 'bg-[#0B0C0E] text-[#A1A6B0] border-white/12 hover:text-[#F4F4F0]'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="space-y-2.5">
                  <legend className="text-sm font-medium text-[#D0D3DA]">Project Stage</legend>
                  <div className="grid grid-cols-3 gap-2">
                    {PROJECT_STAGES.map((stage) => (
                      <button
                        key={stage}
                        type="button"
                        onClick={() => setProjectStage(stage)}
                        className={`py-2.5 px-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer truncate ${
                          projectStage === stage
                            ? 'bg-[#E5A93C] text-[#0B0C0E] border-[#E5A93C] font-semibold'
                            : 'bg-[#0B0C0E] text-[#A1A6B0] border-white/12 hover:text-[#F4F4F0]'
                        }`}
                      >
                        {stage}
                      </button>
                    ))}
                  </div>
                </fieldset>
              </div>

              {/* Interested Products / Services */}
              <fieldset className="space-y-3 pt-2 border-t border-white/[0.06]">
                <legend className="text-sm font-medium text-[#D0D3DA]">
                   Requited IOT switches &amp; Controls
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {Array.from(new Set([...preselectedItems, ...INTEREST_OPTIONS])).map((option) => {
                    const checked = selectedInterests.includes(option);
                    return (
                      <label
                        key={option}
                        className={`flex items-center gap-3 p-3 rounded-lg border text-sm cursor-pointer transition-colors ${
                          checked
                            ? 'bg-[#1A1D24] border-[#E5A93C]/60 text-[#F4F4F0]'
                            : 'bg-[#0B0C0E] border-white/10 text-[#A1A6B0] hover:border-white/20'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleInterest(option)}
                          className="w-4 h-4 accent-[#E5A93C] rounded cursor-pointer shrink-0"
                        />
                        <span>{option}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              {/* Budget Range */}
              <div className="space-y-2.5 pt-2 border-t border-white/[0.06]">
                <label htmlFor="enq-budget" className="block text-sm font-medium text-[#D0D3DA]">
                  Estimated Budget Range (INR)
                </label>
                <select
                  id="enq-budget"
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  className="w-full sm:w-80 px-3.5 py-2.5 text-sm rounded-lg bg-[#0B0C0E] border border-white/12 text-[#F4F4F0] focus:outline-none focus:border-[#E5A93C] tabular-nums"
                >
                  {BUDGET_RANGES.map((range) => (
                    <option key={range} value={range}>
                      {range}
                    </option>
                  ))}
                </select>
              </div>

              {/* Project Notes */}
              <div className="space-y-1.5">
                <label htmlFor="enq-notes" className="block text-sm font-medium text-[#D0D3DA]">
                  Project Notes
                </label>
                <textarea
                  id="enq-notes"
                  rows={4}
                  value={projectNotes}
                  onChange={(e) => setProjectNotes(e.target.value)}
                  placeholder="Share number of bedrooms, switchboards, target handover month, or specific scenes you want..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#0B0C0E] border border-white/12 text-[#F4F4F0] placeholder:text-[#6E7480] focus:outline-none focus:border-[#E5A93C]"
                />
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-lg bg-red-950/40 border border-red-500/40 text-xs text-red-300"
                >
                  Error: {submitError}
                </div>
              )}

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs text-[#8E94A0]">
                  Sent directly to {CONTACT_INFO.email} for your consultation and quote.
                </p>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-7 py-3.5 text-sm font-semibold text-[#0B0C0E] bg-[#E5A93C] hover:bg-[#EEB955] disabled:opacity-60 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4F4F0]"
                >
                  {isSubmitting ? 'Submitting Quote Request...' : 'Submit Quote Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
