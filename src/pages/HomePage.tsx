import {ArrowRight, ShieldCheck, Sliders, Zap} from 'lucide-react';
import {PageId, ProductCategory} from '../types';
import {SERVICE_PILLARS, TESTIMONIALS, VALUE_PROPOSITIONS} from '../data/content';
import {SafeImage} from '../components/SafeImage';
import {FaqSection} from '../components/FaqSection';
import {LiveHomeControlSection} from '../components/LiveHomeControlSection';
import {useHomeAssistant} from '../context/HomeAssistantContext';

interface HomePageProps {
  onNavigate: (page: PageId) => void;
  onSelectCategory: (category: ProductCategory) => void;
  onNotify?: (payload: {title: string; description: string}) => void;
}

const FEATURED_CATEGORIES: {
  category: ProductCategory;
  title: string;
  subtitle: string;
  image: string;
  protocols: string;
}[] = [
  {
    category: 'Switches & Lighting',
    title: 'Smart Switches & Lighting',
    subtitle: 'Capacitive glass touch panels, concealed retrofit relays, and DALI dimming.',
    image: '/src/assets/images/product_smart_switch_1795765564034.jpg',
    protocols: 'Zigbee · Intranet · Alexa · Google Home',
  },
  {
    category: 'Locks & Doorbells',
    title: 'Smart Locks & Doorbells',
    subtitle: 'Biometric mortise locks, guest PIN schedules, and 2K entrance video.',
    image: '/src/assets/images/product_smart_lock_1795765563738.jpg',
    protocols: 'Wi-Fi · Zigbee · Alexa · Google Home',
  },
  {
    category: 'Climate & AC',
    title: 'Climate, AC & Curtains',
    subtitle: 'Split/VRV AC automation, fan control, and whisper-quiet drape motors.',
    image: '/src/assets/images/product_climate_hub_1795765564877.jpg',
    protocols: 'Wi-Fi · Zigbee · Intranet · Alexa',
  },
  {
    category: 'Security & Sensors',
    title: 'Motion & Perimeter Sensors',
    subtitle: 'mmWave occupancy radar, door contacts, and 105 dB intruder alerts.',
    image: '/src/assets/images/product_security_camera_1795765564701.jpg',
    protocols: 'Zigbee · Intranet · UPS Backed',
  },
];

export function HomePage({onNavigate, onSelectCategory, onNotify}: HomePageProps) {
  const {status, entities} = useHomeAssistant();
  const syncedEntityCount = Object.keys(entities).length;

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden border-b border-white/[0.08]">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-medium tracking-wider uppercase text-[#E5A93C]">
                Bengaluru Smart Living Engineering
              </p>

              <h1 className="font-display text-[clamp(2.25rem,4.2vw,3.75rem)] font-bold leading-[1.08] tracking-tight text-[#F4F4F0] text-balance">
                Intelligent homes built for everyday Bengaluru living.
              </h1>

              <p className="text-base sm:text-lg text-[#A1A6B0] leading-relaxed max-w-xl">
                hjot designs, wires, and commissions local-first home automation for apartments and
                villas across Bengaluru—uniting lighting, climate, curtains, and biometric security
                into one calm system.now control you home appliances from your car android system seamlessly,Have your geyser or AC on before you reach home 
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('enquiry')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#0B0C0E] bg-[#E5A93C] hover:bg-[#EEB955] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4F4F0]"
                >
                  Book a Consultation
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('products')}
                  className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium text-[#F4F4F0] border border-white/15 hover:border-white/30 hover:bg-white/[0.04] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
                >
                  Explore Hardware Catalog
                </button>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#8E94A0]">
                <span>Zero-chisel retrofits in 1 day</span>
                <span aria-hidden="true">·</span>
                <span>Works offline on local intranet</span>
                <span aria-hidden="true">·</span>
                <span>2-year on-site Bengaluru warranty</span>
              </div>
            </div>

            {/* Right Dominant 16:9 Architectural Media */}
            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[280px] sm:min-h-[360px] lg:min-h-[440px] rounded-xl overflow-hidden border border-white/[0.08] bg-[#13151A]">
                <SafeImage
                  src="/src/assets/images/hero_smart_living_1795765562389.jpg"
                  alt="Modern Bengaluru apartment living room automated by hjot with cove lighting, motorized drapes, and glass smart switch panel"
                  className="w-full h-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E]/85 via-[#0B0C0E]/15 to-transparent"
                />
                <div className="absolute bottom-0 left-0 right-0 p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-[#E5A93C]">Indiranagar Showcase</p>
                    <p className="text-sm font-medium text-[#F4F4F0] mt-0.5">
                      Cove lighting, motorized drapes &amp; 6-gang glass control
                    </p>
                  </div>
                  <span className="font-mono text-xs text-[#D0D3DA] tabular-nums">
                    {status === 'CONNECTED'
                      ? `MagicDNS Live · ${syncedEntityCount} Entities`
                      : 'Local LAN · 2700K Scene'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Value Propositions Full-Width Strip */}
          <div className="mt-14 pt-10 border-t border-white/[0.08] grid grid-cols-1 md:grid-cols-3 gap-8">
            {VALUE_PROPOSITIONS.map((item, idx) => {
              const Icon = idx === 0 ? Sliders : idx === 1 ? Zap : ShieldCheck;
              return (
                <div key={item.number} className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#8E94A0]">
                    <span className="font-mono tabular-nums text-[#E5A93C]">{item.number}</span>
                    <span className="font-mono tabular-nums">{item.metric}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 text-[#E5A93C] shrink-0" strokeWidth={1.75} />
                    <h2 className="font-display text-lg font-semibold text-[#F4F4F0]">
                      {item.title}
                    </h2>
                  </div>
                  <p className="text-sm text-[#A1A6B0] leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Live Home Assistant Controls via Tailscale MagicDNS */}
      <LiveHomeControlSection onNotify={onNotify} />

      {/* 2. Featured Smart Home Categories */}
      <section className="py-16 lg:py-20 border-b border-white/[0.08] bg-[#0E1014]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#E5A93C] mb-2">
                Curated Hardware
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F4F0] text-balance">
                Featured smart home categories
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#E5A93C] hover:text-[#EEB955] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              View full product catalog
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURED_CATEGORIES.map((cat) => (
              <button
                key={cat.category}
                type="button"
                onClick={() => onSelectCategory(cat.category)}
                className="group text-left rounded-xl overflow-hidden bg-[#13151A] border border-white/[0.08] hover:border-[#E5A93C]/50 transition-all duration-150 flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#181B21]">
                  <SafeImage
                    src={cat.image}
                    alt={cat.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#F4F4F0] group-hover:text-[#E5A93C] transition-colors">
                      {cat.title}
                    </h3>
                    <p className="text-sm text-[#A1A6B0] mt-1.5 leading-relaxed">{cat.subtitle}</p>
                  </div>
                  <p className="text-xs text-[#8E94A0] pt-3 border-t border-white/[0.06]">
                    {cat.protocols}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Service Highlights */}
      <section className="py-16 lg:py-20 border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-4 space-y-5">
              <p className="text-xs font-medium uppercase tracking-wider text-[#E5A93C]">
                End-to-End Execution
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F4F0] text-balance">
                Engineered from wiring plan to long-term care.
              </h2>
              <p className="text-sm sm:text-base text-[#A1A6B0] leading-relaxed">
                Most smart gadgets fail because of weak Wi-Fi, missing neutral wires, or voltage
                surges. Our in-house engineers handle every layer so your system works quietly for
                years.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('services')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#F4F4F0] border border-white/15 hover:border-[#E5A93C]/60 hover:text-[#E5A93C] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  Explore Services &amp; Scenes
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {SERVICE_PILLARS.map((service) => (
                <div
                  key={service.number}
                  className="p-6 rounded-xl bg-[#13151A] border border-white/[0.08] space-y-3"
                >
                  <span className="font-mono text-xs text-[#E5A93C] tabular-nums block">
                    {service.number}.
                  </span>
                  <h3 className="font-display text-lg font-semibold text-[#F4F4F0]">
                    {service.title}
                  </h3>
                  <p className="text-sm text-[#A1A6B0] leading-relaxed">{service.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Customer Trust & Bengaluru Proof */}
      <section className="py-16 lg:py-20 border-b border-white/[0.08] bg-[#0E1014]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-white/[0.08]">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#E5A93C] mb-2">
                Proven Across Bengaluru
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F4F0] text-balance">
                Trusted by homeowners, architects, and villa communities.
              </h2>
            </div>

            <div className="grid grid-cols-3 gap-6 sm:gap-10 shrink-0">
              <div>
                <p className="font-display text-2xl sm:text-3xl font-bold text-[#F4F4F0] tabular-nums">
                  380+
                </p>
                <p className="text-xs text-[#8E94A0] mt-1">Homes automated in Bengaluru</p>
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-bold text-[#F4F4F0] tabular-nums">
                  &lt; 24 hr
                </p>
                <p className="text-xs text-[#8E94A0] mt-1">On-site technician dispatch</p>
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-bold text-[#F4F4F0] tabular-nums">
                  2 Years
                </p>
                <p className="text-xs text-[#8E94A0] mt-1">Installation warranty</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item) => (
              <article
                key={item.id}
                className="p-6 rounded-xl bg-[#13151A] border border-white/[0.08] flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <p className="text-xs text-[#E5A93C] font-medium">
                    {item.neighborhood} · {item.propertyType}
                  </p>
                  <p className="text-sm text-[#8E94A0] leading-relaxed">
                    <span className="text-[#D0D3DA] font-medium">Challenge: </span>
                    {item.before}
                  </p>
                  <p className="text-sm text-[#F4F4F0] leading-relaxed">
                    <span className="text-[#E5A93C] font-medium">Outcome: </span>
                    {item.outcome}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/[0.06]">
                  <p className="text-sm font-semibold text-[#F4F4F0]">{item.name}</p>
                  <p className="text-xs text-[#8E94A0]">{item.role}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Installation FAQ */}
      <FaqSection onNavigate={onNavigate} />

      {/* 6. Final Consultation CTA */}
      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-[#13151A] border border-white/[0.08] p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F4F0] text-balance">
                Plan your smart home with a Bengaluru systems engineer.
              </h2>
              <p className="text-sm sm:text-base text-[#A1A6B0] leading-relaxed">
                Share your floor plan or schedule a complimentary site visit in Indiranagar,
                Koramangala, Whitefield, Sadashivanagar, or anywhere in Bengaluru.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('enquiry')}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#0B0C0E] bg-[#E5A93C] hover:bg-[#EEB955] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                Book a Consultation / Get a Quote
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="px-5 py-3.5 text-sm font-medium text-[#F4F4F0] border border-white/15 hover:border-white/30 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                Visit Experience Studio
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
