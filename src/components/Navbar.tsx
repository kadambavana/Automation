import {useState} from 'react';
import {LogOut, Menu, X} from 'lucide-react';
import {PageId} from '../types';
import {useHomeAssistant} from '../context/HomeAssistantContext';
import {useAuth} from '../context/AuthContext';
import {HaConnectionStatus} from '../types/homeAssistant';

interface NavbarProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
}

const BASE_NAV_ITEMS: {id: PageId; label: string}[] = [
  {id: 'home', label: 'Home'},
  {id: 'products', label: 'Products'},
  {id: 'services', label: 'Services'},
  {id: 'about', label: 'About'},
  {id: 'contact', label: 'Contact'},
];

const STATUS_META: Record<HaConnectionStatus, {label: string; dotClass: string}> = {
  CONNECTED: {label: 'HA Live', dotClass: 'bg-emerald-400'},
  CONNECTING: {label: 'Connecting', dotClass: 'bg-[#E5A93C] animate-pulse'},
  AUTHENTICATING: {label: 'Auth...', dotClass: 'bg-[#E5A93C] animate-pulse'},
  ERROR: {label: 'HA Error', dotClass: 'bg-red-400'},
  DISCONNECTED: {label: 'HA Offline', dotClass: 'bg-[#8E94A0]'},
};

export function Navbar({currentPage, onNavigate}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const {status, openSettings} = useHomeAssistant();
  const {user, logout} = useAuth();
  const statusMeta = STATUS_META[status];

  const canManageUsers = Boolean(user?.role === 'admin' && user.features.canManageUsers);
  const canManageSettings = Boolean(user?.role === 'admin' && user.features.canManageSettings);

  const navItems = canManageUsers
    ? [...BASE_NAV_ITEMS, {id: 'users' as PageId, label: 'Users'}]
    : BASE_NAV_ITEMS;

  const handleNav = (page: PageId) => {
    setMobileMenuOpen(false);
    onNavigate(page);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0B0C0E]/92 backdrop-blur-md border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="h-[50px] w-[65.2031px] border-[5px] border-[#060505] not-italic font-normal font-[Arial] text-[29px] text-[#d9d1d3] tracking-tight hover:text-[#E5A93C] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] rounded-sm pl-[3px] pr-1 -ml-1 cursor-pointer"
        >
          hjot
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-6">
          {navItems.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] rounded-sm ${
                  isActive ? 'text-[#F4F4F0]' : 'text-[#A1A6B0] hover:text-[#F4F4F0]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 bottom-0 h-[2px] bg-[#E5A93C] transition-opacity duration-150 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: User Badge, Logout, HA Status & Primary CTA */}
        <div className="flex items-center gap-2 shrink-0">
          {user && (
            <div
              className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#13151A] border border-white/[0.08] text-xs"
              title={`${user.email} (${user.role})`}
            >
              <span className="font-mono text-[#E5A93C] uppercase text-[10px] font-semibold">
                {user.role}
              </span>
              <span className="text-[#D0D3DA] truncate max-w-[140px]">{user.email}</span>
              <button
                type="button"
                onClick={() => void logout()}
                aria-label="Log out"
                title="Log out"
                className="p-1 rounded text-[#8E94A0] hover:text-[#F4F4F0] hover:bg-white/[0.06] transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {canManageSettings ? (
            <button
              type="button"
              onClick={openSettings}
              title={`Home Assistant status: ${status}`}
              aria-label={`Home Assistant connection status: ${status}. Open settings.`}
              className="hidden sm:inline-flex items-center gap-2 px-2.5 py-2 text-xs font-medium text-[#D0D3DA] border border-white/15 hover:border-white/30 hover:bg-white/[0.04] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
            >
              <span className={`w-2 h-2 rounded-full ${statusMeta.dotClass}`} aria-hidden="true" />
              <span>{status === 'DISCONNECTED' ? 'Link HA' : statusMeta.label}</span>
            </button>
          ) : (
            <span
              title={`Home Assistant status: ${status}`}
              className="hidden sm:inline-flex items-center gap-2 px-2.5 py-2 text-xs font-medium text-[#A1A6B0] border border-white/[0.08] rounded-lg whitespace-nowrap shrink-0"
            >
              <span className={`w-2 h-2 rounded-full ${statusMeta.dotClass}`} aria-hidden="true" />
              <span>{statusMeta.label}</span>
            </span>
          )}

          <button
            type="button"
            onClick={() => handleNav('enquiry')}
            className="hidden sm:inline-flex items-center justify-center px-3.5 py-2 text-xs font-semibold text-[#0B0C0E] bg-[#E5A93C] hover:bg-[#EEB955] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4F4F0]"
          >
            Get a Quote
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#F4F4F0] hover:bg-white/[0.06] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-white/[0.08] bg-[#0B0C0E] px-4 py-4 space-y-2">
          {user && (
            <div className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg bg-[#13151A] border border-white/[0.08]">
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#F4F4F0] truncate">{user.email}</p>
                <p className="text-[11px] font-mono text-[#E5A93C] uppercase">{user.role}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  void logout();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#D0D3DA] border border-white/15 hover:bg-white/[0.04] cursor-pointer shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                Logout
              </button>
            </div>
          )}

          <div className="space-y-1">
            {navItems.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`w-full text-left px-3 py-3 rounded-lg text-base font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#161920] text-[#E5A93C]'
                      : 'text-[#D0D3DA] hover:bg-white/[0.04] hover:text-[#F4F4F0]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="pt-2 space-y-2">
            {canManageSettings ? (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openSettings();
                }}
                className="w-full py-2.5 px-4 rounded-lg text-xs font-medium text-[#D0D3DA] border border-white/15 hover:bg-white/[0.04] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className={`w-2 h-2 rounded-full ${statusMeta.dotClass}`} aria-hidden="true" />
                <span>Home Assistant · {statusMeta.label}</span>
              </button>
            ) : (
              <div className="w-full py-2.5 px-4 rounded-lg text-xs font-medium text-[#A1A6B0] border border-white/[0.08] inline-flex items-center justify-center gap-2">
                <span className={`w-2 h-2 rounded-full ${statusMeta.dotClass}`} aria-hidden="true" />
                <span>Home Assistant · {statusMeta.label}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => handleNav('enquiry')}
              className="w-full py-3 px-4 rounded-lg text-sm font-semibold text-[#0B0C0E] bg-[#E5A93C] hover:bg-[#EEB955] transition-colors cursor-pointer"
            >
              Get a Quote
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
