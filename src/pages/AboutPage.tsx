import {ArrowRight, Award, MapPin, ShieldCheck, Wrench} from 'lucide-react';
import {PageId} from '../types';
import {BENGALURU_AREAS, INSTALLATION_PROCESS} from '../data/content';
import {SafeImage} from '../components/SafeImage';

interface AboutPageProps {
  onNavigate: (page: PageId) => void;
}

export function AboutPage({onNavigate}: AboutPageProps) {
  return (
    <div className="py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Story & Mission Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch pb-12 border-b border-white/[0.08]">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
            <p className="text-xs font-medium uppercase tracking-wider text-[#E5A93C]">
              About hjot · Bengaluru
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F0] text-balance">
              Practical home engineering, never fragile gadgetry.
            </h1>
            <p className="text-sm sm:text-base text-[#A1A6B0] leading-relaxed">
              Founded in Bengaluru by electrical systems engineers and residential automation
              specialists, hjot was built to solve a frustrating gap: imported smart home products
              often fail under Indian voltage swings, thick RCC walls, and unreliable broadband.
            </p>
            <p className="text-sm sm:text-base text-[#A1A6B0] leading-relaxed">
              Our mission is straightforward—deliver dependable, local-first automation that feels
              natural to every generation in the household, backed by an accountable neighborhood
              engineering team in Indiranagar.
            </p>
            <div className="pt-2 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => onNavigate('enquiry')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#0B0C0E] bg-[#E5A93C] hover:bg-[#EEB955] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                Book a Consultation
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="px-5 py-3 text-sm font-medium text-[#F4F4F0] border border-white/15 hover:border-white/30 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                Visit Experience Studio
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] sm:min-h-[340px] rounded-xl overflow-hidden border border-white/[0.08] bg-[#13151A]">
              <SafeImage
                src="/src/assets/images/about_experience_studio_1795765565333.jpg"
                alt="hjot Experience Studio and consultation lounge on 100 Feet Road, Indiranagar, Bengaluru"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* Certified Technicians & Warranty Promise */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl bg-[#13151A] border border-white/[0.08] space-y-3">
            <Wrench className="w-5 h-5 text-[#E5A93C]" strokeWidth={1.75} />
            <h2 className="font-display text-lg font-semibold text-[#F4F4F0]">
              Certified In-House Technicians
            </h2>
            <p className="text-sm text-[#A1A6B0] leading-relaxed">
              We never outsource installations to unverified gig contractors. Every technician is
              on our payroll, background-verified, and trained in Karnataka electrical safety
              standards, earthing diagnostics, and Zigbee RF planning.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-[#13151A] border border-white/[0.08] space-y-3">
            <ShieldCheck className="w-5 h-5 text-[#E5A93C]" strokeWidth={1.75} />
            <h2 className="font-display text-lg font-semibold text-[#F4F4F0]">
              2-Year Workmanship Warranty
            </h2>
            <p className="text-sm text-[#A1A6B0] leading-relaxed">
              Beyond manufacturer OEM hardware warranties (1–3 years), hjot covers all wiring
              terminations, hub configuration, and scene programming with a full 2-year installation
              warranty at zero labor cost.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-[#13151A] border border-white/[0.08] space-y-3">
            <Award className="w-5 h-5 text-[#E5A93C]" strokeWidth={1.75} />
            <h2 className="font-display text-lg font-semibold text-[#F4F4F0]">
              24-Hour Bengaluru SLA
            </h2>
            <p className="text-sm text-[#A1A6B0] leading-relaxed">
              If a router is swapped, an inverter trips, or a panel needs recalibration, our
              diagnostics desk troubleshoots remotely within 2 hours and dispatches an engineer
              on-site within 24 business hours.
            </p>
          </div>
        </section>

        {/* Step-by-Step Installation Process */}
        <section className="space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium uppercase tracking-wider text-[#E5A93C]">
              How We Work
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F4F4F0]">
              Our 5-step installation process
            </h2>
            <p className="text-sm sm:text-base text-[#A1A6B0]">
              Predictable timelines and clean documentation from site audit through family handover.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {INSTALLATION_PROCESS.map((item) => (
              <div
                key={item.step}
                className="p-5 rounded-xl bg-[#13151A] border border-white/[0.08] flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-[#E5A93C] tabular-nums">{item.step}.</span>
                    <span className="font-mono text-[#8E94A0] tabular-nums">{item.timeline}</span>
                  </div>
                  <h3 className="font-display text-base font-semibold text-[#F4F4F0]">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#A1A6B0] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bengaluru Service Areas */}
        <section className="rounded-xl bg-[#13151A] border border-white/[0.08] p-7 sm:p-10 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#E5A93C]">
                <MapPin className="w-4 h-4" />
                <span>Service Coverage</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-[#F4F4F0]">
                Serving Bengaluru &amp; surrounding residential corridors
              </h2>
              <p className="text-sm text-[#A1A6B0]">
                Complimentary initial site surveys across BBMP limits and major villa corridors
                extending to Devanahalli, Sarjapur, and Electronic City.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('enquiry')}
              className="px-5 py-3 text-sm font-semibold text-[#0B0C0E] bg-[#E5A93C] hover:bg-[#EEB955] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Schedule Survey in Your Area
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-y-3 gap-x-6 pt-4 border-t border-white/[0.08]">
            {BENGALURU_AREAS.map((area) => (
              <div key={area} className="text-sm text-[#D0D3DA] py-1">
                {area}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
