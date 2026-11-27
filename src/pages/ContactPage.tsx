import {FormEvent, useState} from 'react';
import {Check, Clock, Copy, Mail, MapPin, MessageSquare, Phone} from 'lucide-react';
import {CONTACT_INFO} from '../data/content';

export function ContactPage() {
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [mapZoom, setMapZoom] = useState<'neighborhood' | 'street'>('neighborhood');

  const [quickName, setQuickName] = useState('');
  const [quickContact, setQuickContact] = useState('');
  const [quickMessage, setQuickMessage] = useState('');
  const [quickError, setQuickError] = useState('');
  const [quickSent, setQuickSent] = useState(false);

  const handleCopyAddress = () => {
    const fullAddress = `${CONTACT_INFO.addressLine1}, ${CONTACT_INFO.addressLine2}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(fullAddress).catch(() => {});
    }
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2500);
  };

  const handleQuickSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (quickName.trim().length < 2 || quickContact.trim().length < 5 || quickMessage.trim().length < 5) {
      setQuickError('Please fill in your name, phone or email, and a short message.');
      return;
    }
    setQuickError('');
    setQuickSent(true);
  };

  return (
    <div className="py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="space-y-3 max-w-2xl pb-8 border-b border-white/[0.08]">
          <p className="text-xs font-medium uppercase tracking-wider text-[#E5A93C]">
            Contact &amp; Experience Studio
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F0] text-balance">
            Speak with our Bengaluru engineering desk or visit Indiranagar.
          </h1>
          <p className="text-sm sm:text-base text-[#A1A6B0] leading-relaxed">
            Test our capacitive glass switches, biometric locks, and local-first scenes in person
            at our 100 Feet Road studio, or message us directly on WhatsApp.
          </p>
        </div>

        {/* Direct Contact Channels + Quick Contact Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left: Direct Channels */}
          <div className="lg:col-span-5 space-y-5">
            <div className="p-6 rounded-xl bg-[#13151A] border border-white/[0.08] space-y-5">
              <div className="flex items-start gap-3.5">
                <Phone className="w-5 h-5 text-[#E5A93C] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-xs text-[#8E94A0]">Direct Phone</p>
                  <p>
                    <a
                      href={CONTACT_INFO.phoneHref}
                      className="text-base font-semibold text-[#F4F4F0] hover:text-[#E5A93C] transition-colors tabular-nums"
                    >
                      {CONTACT_INFO.mobileDisplay}
                    </a>
                  </p>
                  <p className="text-xs text-[#A1A6B0] tabular-nums">
                    Studio Desk: {CONTACT_INFO.phoneDisplay}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-white/[0.06] flex items-start gap-3.5">
                <MessageSquare className="w-5 h-5 text-[#E5A93C] shrink-0 mt-0.5" />
                <div className="space-y-2">
                  <p className="text-xs text-[#8E94A0]">WhatsApp Quick-Chat</p>
                  <p className="text-sm text-[#A1A6B0]">
                    Send photos of your switchboards or floor plan for a quick estimate.
                  </p>
                  <a
                    href={CONTACT_INFO.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0B0C0E] bg-[#E5A93C] hover:bg-[#EEB955] rounded-lg transition-colors whitespace-nowrap"
                  >
                    Chat on WhatsApp
                  </a>
                </div>
              </div>

              <div className="pt-4 border-t border-white/[0.06] flex items-start gap-3.5">
                <Mail className="w-5 h-5 text-[#E5A93C] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-xs text-[#8E94A0]">Email Address</p>
                  <a
                    href={`mailto:${CONTACT_INFO.email}`}
                    className="text-base font-medium text-[#F4F4F0] hover:text-[#E5A93C] transition-colors"
                  >
                    {CONTACT_INFO.email}
                  </a>
                </div>
              </div>

              <div className="pt-4 border-t border-white/[0.06] flex items-start gap-3.5">
                <Clock className="w-5 h-5 text-[#E5A93C] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-xs text-[#8E94A0]">Business Hours</p>
                  <p className="text-sm text-[#D0D3DA]">{CONTACT_INFO.hoursWeekday}</p>
                  <p className="text-xs text-[#8E94A0]">{CONTACT_INFO.hoursSunday}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-white/[0.06] flex items-start gap-3.5">
                <MapPin className="w-5 h-5 text-[#E5A93C] shrink-0 mt-0.5" />
                <div className="space-y-2">
                  <p className="text-xs text-[#8E94A0]">Office &amp; Experience Studio</p>
                  <p className="text-sm text-[#F4F4F0] leading-relaxed">
                    {CONTACT_INFO.addressLine1}
                    <br />
                    {CONTACT_INFO.addressLine2}
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E5A93C] hover:text-[#EEB955] cursor-pointer"
                  >
                    {copiedAddress ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Address copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy studio address
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Quick Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-xl bg-[#13151A] border border-white/[0.08] p-6 sm:p-8 h-full flex flex-col justify-between">
              {quickSent ? (
                <div className="py-10 space-y-4">
                  <div className="w-10 h-10 rounded-lg bg-[#E5A93C]/15 text-[#E5A93C] flex items-center justify-center">
                    <Check className="w-5 h-5" />
                  </div>
                  <h2 className="font-display text-2xl font-bold text-[#F4F4F0]">
                    Message sent to our Bengaluru desk.
                  </h2>
                  <p className="text-sm text-[#A1A6B0] leading-relaxed max-w-md">
                    Thanks, {quickName}. Our Indiranagar coordinator will respond to{' '}
                    <span className="text-[#F4F4F0]">{quickContact}</span> shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickSent(false);
                      setQuickName('');
                      setQuickContact('');
                      setQuickMessage('');
                    }}
                    className="px-4 py-2 text-xs font-medium text-[#F4F4F0] border border-white/15 rounded-lg hover:border-white/30 cursor-pointer"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleQuickSubmit} noValidate className="space-y-5">
                  <div className="space-y-1">
                    <h2 className="font-display text-xl font-bold text-[#F4F4F0]">
                      Send a quick message
                    </h2>
                    <p className="text-sm text-[#A1A6B0]">
                      Have a quick question about compatibility, studio visits, or support?
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="quick-name" className="block text-sm font-medium text-[#D0D3DA]">
                        Your Name
                      </label>
                      <input
                        id="quick-name"
                        type="text"
                        value={quickName}
                        onChange={(e) => setQuickName(e.target.value)}
                        placeholder="Full name"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#0B0C0E] border border-white/12 text-[#F4F4F0] placeholder:text-[#6E7480] focus:outline-none focus:border-[#E5A93C]"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="quick-contact" className="block text-sm font-medium text-[#D0D3DA]">
                        Phone or Email
                      </label>
                      <input
                        id="quick-contact"
                        type="text"
                        value={quickContact}
                        onChange={(e) => setQuickContact(e.target.value)}
                        placeholder="+91 98450... or email"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#0B0C0E] border border-white/12 text-[#F4F4F0] placeholder:text-[#6E7480] focus:outline-none focus:border-[#E5A93C]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="quick-msg" className="block text-sm font-medium text-[#D0D3DA]">
                      Message
                    </label>
                    <textarea
                      id="quick-msg"
                      rows={5}
                      value={quickMessage}
                      onChange={(e) => setQuickMessage(e.target.value)}
                      placeholder="Ask about a studio demo, existing smart switch compatibility, or Bengaluru support..."
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#0B0C0E] border border-white/12 text-[#F4F4F0] placeholder:text-[#6E7480] focus:outline-none focus:border-[#E5A93C]"
                    />
                  </div>

                  {quickError && (
                    <p className="text-xs text-red-400" role="alert">
                      Error: {quickError}
                    </p>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-6 py-3 text-sm font-semibold text-[#0B0C0E] bg-[#E5A93C] hover:bg-[#EEB955] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Send Message
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Embedded Map Placeholder (Architectural Vector Grid of Indiranagar, Bengaluru) */}
        <section aria-label="Studio Location Map" className="rounded-2xl overflow-hidden bg-[#13151A] border border-white/[0.08]">
          <div className="px-6 py-4 border-b border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-[#F4F4F0]">
                Indiranagar Experience Studio Map
              </h2>
              <p className="text-xs text-[#8E94A0]">
                100 Feet Road · 400m from Indiranagar Metro Station · Dedicated visitor parking
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="inline-flex p-0.5 rounded-lg bg-[#0B0C0E] border border-white/10">
                <button
                  type="button"
                  onClick={() => setMapZoom('neighborhood')}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    mapZoom === 'neighborhood'
                      ? 'bg-[#E5A93C] text-[#0B0C0E]'
                      : 'text-[#A1A6B0] hover:text-[#F4F4F0]'
                  }`}
                >
                  Neighborhood View
                </button>
                <button
                  type="button"
                  onClick={() => setMapZoom('street')}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    mapZoom === 'street'
                      ? 'bg-[#E5A93C] text-[#0B0C0E]'
                      : 'text-[#A1A6B0] hover:text-[#F4F4F0]'
                  }`}
                >
                  Street Block
                </button>
              </div>
            </div>
          </div>

          <div className="relative h-72 sm:h-80 bg-[#0B0C0E] overflow-hidden select-none">
            {/* Clean Architectural Street Grid Placeholder */}
            <svg
              viewBox="0 0 900 320"
              className="w-full h-full object-cover"
              role="img"
              aria-label="Map placeholder showing hjot Experience Studio on 100 Feet Road, Indiranagar, Bengaluru"
            >
              <rect width="900" height="320" fill="#0B0C0E" />
              {/* Subtle city blocks */}
              <g stroke="#1E222B" strokeWidth="1">
                <line x1="0" y1="60" x2="900" y2="60" />
                <line x1="0" y1="140" x2="900" y2="140" />
                <line x1="0" y1="220" x2="900" y2="220" />
                <line x1="160" y1="0" x2="160" y2="320" />
                <line x1="340" y1="0" x2="340" y2="320" />
                <line x1="560" y1="0" x2="560" y2="320" />
                <line x1="740" y1="0" x2="740" y2="320" />
              </g>

              {/* Major Indiranagar Arterial Roads */}
              <line x1="450" y1="0" x2="450" y2="320" stroke="#2D3340" strokeWidth={mapZoom === 'street' ? 18 : 12} />
              <line x1="0" y1="180" x2="900" y2="180" stroke="#252A34" strokeWidth={mapZoom === 'street' ? 12 : 8} />
              <line x1="250" y1="0" x2="250" y2="320" stroke="#1E232D" strokeWidth="6" />

              {/* Road Labels */}
              <text x="466" y="42" fill="#7E8490" fontSize="11" fontFamily="monospace">
                100 FEET ROAD
              </text>
              <text x="70" y="168" fill="#7E8490" fontSize="11" fontFamily="monospace">
                12TH MAIN / CMH LINK
              </text>
              <text x="262" y="295" fill="#636975" fontSize="10" fontFamily="monospace">
                INDIRANAGAR METRO (400M)
              </text>

              {/* Studio Pin */}
              <circle cx="450" cy="145" r={mapZoom === 'street' ? 28 : 20} fill="#E5A93C" fillOpacity="0.16" />
              <circle cx="450" cy="145" r="8" fill="#E5A93C" />
              <circle cx="450" cy="145" r="3" fill="#0B0C0E" />
            </svg>

            {/* Map Overlay Info Card */}
            <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-80 p-4 rounded-xl bg-[#13151A]/95 backdrop-blur border border-white/10 space-y-1">
              <p className="text-xs font-semibold text-[#E5A93C]">hjot Experience Studio</p>
              <p className="text-xs text-[#D0D3DA]">
                #42, 100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru 560038
              </p>
              <p className="text-[11px] font-mono text-[#8E94A0] tabular-nums pt-1">
                12.9784° N, 77.6408° E · Map Placeholder
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
