import {useMemo, useState} from 'react';
import {ArrowRight, ChevronDown} from 'lucide-react';
import {FaqCategory, PageId} from '../types';
import {FAQ_ITEMS} from '../data/content';

interface FaqSectionProps {
  onNavigate?: (page: PageId) => void;
  embedded?: boolean;
}

const FAQ_CATEGORIES: ('All' | FaqCategory)[] = [
  'All',
  'Installation & Wiring',
  'Reliability & Power',
  'Warranty & Support',
];

export function FaqSection({onNavigate, embedded = false}: FaqSectionProps) {
  const [activeCategory, setActiveCategory] = useState<'All' | FaqCategory>('All');
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);

  const visibleItems = useMemo(() => {
    if (activeCategory === 'All') {
      return FAQ_ITEMS;
    }
    return FAQ_ITEMS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const handleCategoryChange = (category: 'All' | FaqCategory) => {
    setActiveCategory(category);
    const firstMatch =
      category === 'All'
        ? FAQ_ITEMS[0]
        : FAQ_ITEMS.find((item) => item.category === category);
    if (firstMatch) {
      setOpenId(firstMatch.id);
    }
  };

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? '' : id));
  };

  return (
    <section
      aria-labelledby="faq-heading"
      className={embedded ? 'space-y-8' : 'py-16 lg:py-20 border-b border-white/[0.08] bg-[#0E1014]'}
    >
      <div className={embedded ? '' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8'}>
        {/* Header & Category Filter */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-wider text-[#E5A93C]">
              Installation FAQ
            </p>
            <h2
              id="faq-heading"
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F4F0] text-balance"
            >
              Common questions about smart home installations.
            </h2>
            <p className="text-sm sm:text-base text-[#A1A6B0]">
              Clear answers on retrofits, BESCOM power resilience, offline control, and Bengaluru
              service coverage.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter FAQ by topic"
            className="flex flex-wrap items-center gap-1.5 p-1 bg-[#13151A] border border-white/[0.08] rounded-lg self-start lg:self-auto"
          >
            {FAQ_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategoryChange(category)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#E5A93C] text-[#0B0C0E] font-semibold'
                      : 'text-[#A1A6B0] hover:text-[#F4F4F0]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Accordion Container */}
        <div className="rounded-xl bg-[#13151A] border border-white/[0.08] divide-y divide-white/[0.08]">
          {visibleItems.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const buttonId = `faq-btn-${item.id}`;

            return (
              <div key={item.id}>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(item.id)}
                  className="w-full px-6 py-5 text-left flex items-center justify-between gap-6 hover:bg-white/[0.02] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E5A93C]"
                >
                  <div className="space-y-1">
                    <span className="block text-xs text-[#8E94A0]">{item.category}</span>
                    <span className="block font-display text-base sm:text-lg font-semibold text-[#F4F4F0]">
                      {item.question}
                    </span>
                  </div>
                  <ChevronDown
                    aria-hidden="true"
                    className={`w-5 h-5 text-[#E5A93C] shrink-0 transition-transform duration-150 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="px-6 pb-6 pt-1 text-sm sm:text-base text-[#A1A6B0] leading-relaxed max-w-4xl"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Still have a question footer strip */}
        {onNavigate && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 text-sm text-[#A1A6B0]">
            <p>
              Have a question specific to your floor plan, switchboard depth, or inverter wiring?
            </p>
            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="text-sm font-medium text-[#F4F4F0] hover:text-[#E5A93C] transition-colors whitespace-nowrap cursor-pointer"
              >
                Ask Our Engineering Desk
              </button>
              <button
                type="button"
                onClick={() => onNavigate('enquiry')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E5A93C] hover:text-[#EEB955] transition-colors whitespace-nowrap cursor-pointer"
              >
                Book a Site Audit
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
