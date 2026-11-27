import {PageId} from '../types';
import {BENGALURU_AREAS, CONTACT_INFO} from '../data/content';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

export function Footer({onNavigate}: FooterProps) {
  return (
    <footer className="bg-[#08090B] border-t border-white/[0.08] text-[#A1A6B0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/[0.08]">
          {/* Brand & Bengaluru Anchor */}
          <div className="md:col-span-4 space-y-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="font-display text-2xl font-bold tracking-tight text-[#F4F4F0] hover:text-[#E5A93C] transition-colors cursor-pointer"
            >
              hjot
            </button>
            <p className="text-sm leading-relaxed text-[#A1A6B0] max-w-sm">
              Engineered home automation for Bengaluru apartments, villas, and architectural spaces.
              Local-first reliability, surge-safe hardware, and certified on-site support.
            </p>
            <div className="text-xs text-[#8E94A0] space-y-1 pt-1">
              <p>{CONTACT_INFO.addressLine1}</p>
              <p>{CONTACT_INFO.addressLine2}</p>
            </div>
          </div>

          {/* Site Navigation */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-[#F4F4F0]">Navigation</h3>
            <ul className="space-y-2.5 text-sm">
              {(
                [
                  {id: 'home', label: 'Home'},
                  {id: 'products', label: 'Products'},
                  {id: 'services', label: 'Services'},
                  {id: 'about', label: 'About Us'},
                  {id: 'enquiry', label: 'Get a Quote'},
                  {id: 'contact', label: 'Contact'},
                ] as {id: PageId; label: string}[]
              ).map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className="hover:text-[#F4F4F0] transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Service Corridors */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-[#F4F4F0]">Bengaluru Service Areas</h3>
            <p className="text-sm leading-relaxed text-[#8E94A0]">
              {BENGALURU_AREAS.slice(0, 8).join(' · ')} &amp; surrounding residential corridors.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="text-sm font-medium text-[#E5A93C] hover:text-[#EEB955] transition-colors cursor-pointer"
            >
              View full coverage map
            </button>
          </div>

          {/* Direct Contact */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-[#F4F4F0]">Consultation Desk</h3>
            <div className="space-y-2 text-sm">
              <p>
                <a
                  href={CONTACT_INFO.phoneHref}
                  className="text-[#D0D3DA] hover:text-[#E5A93C] transition-colors tabular-nums"
                >
                  {CONTACT_INFO.mobileDisplay}
                </a>
              </p>
              <p>
                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className="text-[#D0D3DA] hover:text-[#E5A93C] transition-colors"
                >
                  {CONTACT_INFO.email}
                </a>
              </p>
              <p className="text-xs text-[#8E94A0] pt-1">{CONTACT_INFO.hoursWeekday}</p>
            </div>
            <div className="pt-2">
              <a
                href={CONTACT_INFO.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-4 py-2 text-xs font-semibold text-[#F4F4F0] border border-white/15 hover:border-[#E5A93C]/60 hover:text-[#E5A93C] rounded-lg transition-colors whitespace-nowrap"
              >
                WhatsApp Quick-Chat
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#7E8490]">
          <p>© {new Date().getFullYear()} hjot Home Automation Bengaluru. All rights reserved.</p>
          <p>2-Year Workmanship Warranty · Local Intranet &amp; Zigbee Architecture</p>
        </div>
      </div>
    </footer>
  );
}
