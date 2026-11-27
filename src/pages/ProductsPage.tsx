import {useMemo, useState} from 'react';
import {ArrowRight, RotateCcw, Search} from 'lucide-react';
import {CompatibilityProtocol, ProductCategory, ProductItem} from '../types';
import {
  COMPATIBILITY_PROTOCOLS,
  PRODUCT_CATALOG,
  PRODUCT_CATEGORIES,
} from '../data/catalog';
import {SafeImage} from '../components/SafeImage';

interface ProductsPageProps {
  selectedCategory: ProductCategory | 'All';
  onCategoryChange: (cat: ProductCategory | 'All') => void;
  onEnquireProduct: (product: ProductItem) => void;
}

export function ProductsPage({
  selectedCategory,
  onCategoryChange,
  onEnquireProduct,
}: ProductsPageProps) {
  const [selectedProtocol, setSelectedProtocol] = useState<CompatibilityProtocol | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCT_CATALOG.filter((item) => {
      const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesProto =
        selectedProtocol === 'All' || item.compatibility.includes(selectedProtocol);
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.shortDescription.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesProto && matchesQuery;
    });
  }, [selectedCategory, selectedProtocol, searchQuery]);

  const hasActiveFilters =
    selectedCategory !== 'All' || selectedProtocol !== 'All' || searchQuery.trim() !== '';

  const resetFilters = () => {
    onCategoryChange('All');
    setSelectedProtocol('All');
    setSearchQuery('');
  };

  return (
    <div className="py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/[0.08]">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-wider text-[#E5A93C]">
              Hardware &amp; Curated Bundles
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F0] text-balance">
              Smart home devices tested for Indian grids and concrete walls.
            </h1>
            <p className="text-sm sm:text-base text-[#A1A6B0] leading-relaxed">
              Every device works with standard Indian modular boxes and Bengaluru power conditions.
              Select any item or bundle to pre-fill your custom quotation request.
            </p>
          </div>

          <div className="w-full lg:w-80 shrink-0">
            <label htmlFor="product-search" className="sr-only">
              Search devices or bundles
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#8E94A0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="product-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search switches, locks, Zigbee..."
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg bg-[#13151A] border border-white/10 text-[#F4F4F0] placeholder:text-[#7E8490] focus:outline-none focus:border-[#E5A93C]"
              />
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by product category">
            <button
              type="button"
              onClick={() => onCategoryChange('All')}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === 'All'
                  ? 'bg-[#E5A93C] text-[#0B0C0E] font-semibold'
                  : 'bg-[#13151A] text-[#A1A6B0] border border-white/[0.08] hover:text-[#F4F4F0]'
              }`}
            >
              All Devices
            </button>
            {PRODUCT_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => onCategoryChange(category)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === category
                    ? 'bg-[#E5A93C] text-[#0B0C0E] font-semibold'
                    : 'bg-[#13151A] text-[#A1A6B0] border border-white/[0.08] hover:text-[#F4F4F0]'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by compatibility protocol">
              <span className="text-xs text-[#8E94A0] mr-1">Compatibility:</span>
              <button
                type="button"
                onClick={() => setSelectedProtocol('All')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedProtocol === 'All'
                    ? 'bg-white/15 text-[#F4F4F0]'
                    : 'text-[#8E94A0] hover:text-[#F4F4F0]'
                }`}
              >
                All Protocols
              </button>
              {COMPATIBILITY_PROTOCOLS.map((proto) => (
                <button
                  key={proto}
                  type="button"
                  onClick={() => setSelectedProtocol(proto)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedProtocol === proto
                      ? 'bg-white/15 text-[#F4F4F0]'
                      : 'text-[#8E94A0] hover:text-[#F4F4F0]'
                  }`}
                >
                  {proto}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-4 text-xs text-[#8E94A0]">
              <span className="tabular-nums">
                Showing {filteredProducts.length} of {PRODUCT_CATALOG.length} items
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 text-[#E5A93C] hover:text-[#EEB955] font-medium cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset filters
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-16 px-6 text-center rounded-xl bg-[#13151A] border border-white/[0.08] space-y-3">
            <p className="font-display text-lg font-semibold text-[#F4F4F0]">
              No matching devices found
            </p>
            <p className="text-sm text-[#A1A6B0]">
              Try clearing one of your compatibility or category filters to view all hardware.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-2 inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0B0C0E] bg-[#E5A93C] rounded-lg cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <article
                key={product.id}
                className="rounded-xl overflow-hidden bg-[#13151A] border border-white/[0.08] flex flex-col justify-between hover:border-white/20 transition-colors"
              >
                <div>
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#181B21]">
                    <SafeImage
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="p-6 space-y-3">
                    <p className="text-xs font-medium text-[#E5A93C]">{product.category}</p>
                    <h2 className="font-display text-lg font-semibold text-[#F4F4F0]">
                      {product.name}
                    </h2>
                    <p className="text-sm text-[#A1A6B0] leading-relaxed">
                      {product.shortDescription}
                    </p>

                    <div className="pt-2 space-y-1.5">
                      {product.highlights.map((hl) => (
                        <p key={hl} className="text-xs text-[#8E94A0] leading-relaxed">
                          — {hl}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-4 border-t border-white/[0.06] space-y-4">
                  <div className="text-xs text-[#D0D3DA]">
                    <span className="text-[#8E94A0]">Compatibility: </span>
                    {product.compatibility.join(' · ')}
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-display text-lg font-bold text-[#F4F4F0] tabular-nums">
                        {product.priceInr}
                      </p>
                      <p className="text-xs text-[#8E94A0]">{product.priceNote}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onEnquireProduct(product)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#0B0C0E] bg-[#E5A93C] hover:bg-[#EEB955] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4F4F0]"
                    >
                      Enquire Now
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
