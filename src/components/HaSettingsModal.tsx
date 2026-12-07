import {FormEvent, useEffect, useMemo, useState} from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  Loader2,
  RefreshCw,
  Shield,
  Trash2,
  Unplug,
  X,
} from 'lucide-react';
import {useHomeAssistant} from '../context/HomeAssistantContext';
import {useAuth} from '../context/AuthContext';
import {buildMagicDnsWsUrl} from '../services/homeAssistantWs';

export function HaSettingsModal() {
  const {user} = useAuth();
  const {
    status,
    error,
    wsUrl,
    haVersion,
    hostname,
    hasSavedToken,
    entities,
    reconnectInfo,
    isSettingsOpen,
    closeSettings,
    connect,
    disconnect,
    reconnectNow,
    clearCredentials,
  } = useHomeAssistant();

  const [hostInput, setHostInput] = useState(hostname);
  const [tokenInput, setTokenInput] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [showSetupGuide, setShowSetupGuide] = useState(false);
  const [localValidationError, setLocalValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (isSettingsOpen) {
      setHostInput(hostname);
      setTokenInput('');
      setLocalValidationError(null);
    }
  }, [isSettingsOpen, hostname]);

  useEffect(() => {
    if (!isSettingsOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeSettings();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSettingsOpen, closeSettings]);

  const previewUrl = useMemo(() => {
    if (!hostInput.trim()) return null;
    try {
      return buildMagicDnsWsUrl(hostInput).wsUrl;
    } catch {
      return null;
    }
  }, [hostInput]);

  if (!isSettingsOpen || !user || user.role !== 'admin' || !user.features.canManageSettings) {
    return null;
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setLocalValidationError(null);

    if (!hostInput.trim()) {
      setLocalValidationError('Enter your Tailscale MagicDNS hostname.');
      return;
    }

    let finalToken = tokenInput.trim();
    if (!finalToken && hasSavedToken) {
      try {
        const stored = window.localStorage.getItem('hjot_ha_magicdns_config');
        if (stored) {
          const parsed = JSON.parse(stored) as {token?: string};
          finalToken = parsed.token?.trim() ?? '';
        }
      } catch {
        // fallback to env if saved via env
      }
      if (!finalToken) {
        finalToken = import.meta.env.VITE_HA_TOKEN?.trim() ?? '';
      }
    }

    if (!finalToken) {
      setLocalValidationError('Enter a Home Assistant Long-Lived Access Token.');
      return;
    }

    try {
      buildMagicDnsWsUrl(hostInput);
    } catch (err) {
      setLocalValidationError(err instanceof Error ? err.message : 'Invalid MagicDNS hostname.');
      return;
    }

    connect({hostname: hostInput, token: finalToken}, true);
  };

  const entityCount = Object.keys(entities).length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ha-settings-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={closeSettings}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#13151A] border border-white/[0.1] shadow-2xl p-6 sm:p-7 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wider text-[#E5A93C]">
              Tailscale MagicDNS Bridge
            </p>
            <h2 id="ha-settings-title" className="font-display text-xl font-bold text-[#F4F4F0]">
              Home Assistant Live Connection
            </h2>
          </div>
          <button
            type="button"
            onClick={closeSettings}
            aria-label="Close Home Assistant settings"
            className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#8E94A0] hover:text-[#F4F4F0] hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Status Strip */}
        <div className="rounded-xl bg-[#0B0C0E] border border-white/[0.08] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {status === 'CONNECTED' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
            {(status === 'CONNECTING' || status === 'AUTHENTICATING') && (
              <Loader2 className="w-4 h-4 text-[#E5A93C] animate-spin shrink-0" />
            )}
            {status === 'ERROR' && <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />}
            {status === 'DISCONNECTED' && <Unplug className="w-4 h-4 text-[#8E94A0] shrink-0" />}

            <div>
              <p className="text-xs font-semibold text-[#F4F4F0] tracking-wide">
                Status: <span className="font-mono">{status}</span>
              </p>
              <p className="text-xs text-[#8E94A0]">
                {status === 'CONNECTED'
                  ? `${entityCount} entities synced${haVersion ? ` · HA ${haVersion}` : ''}`
                  : wsUrl || 'Not connected'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {status === 'CONNECTED' && (
              <button
                type="button"
                onClick={disconnect}
                className="px-3 py-1.5 text-xs font-medium text-[#D0D3DA] border border-white/15 hover:border-white/30 rounded-lg transition-colors cursor-pointer"
              >
                Disconnect
              </button>
            )}
            {status !== 'CONNECTED' && status !== 'DISCONNECTED' && hostname && (
              <button
                type="button"
                onClick={reconnectNow}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E5A93C] border border-[#E5A93C]/40 hover:bg-[#E5A93C]/10 rounded-lg transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry Now
              </button>
            )}
          </div>
        </div>

        {/* Error / Backoff Notice */}
        {(localValidationError || error) && (
          <div
            role="alert"
            className="rounded-xl bg-red-500/10 border border-red-500/30 p-3.5 text-xs text-red-200 space-y-1"
          >
            <p className="font-semibold text-red-100">{localValidationError || error}</p>
            {reconnectInfo && status !== 'DISCONNECTED' && (
              <p className="text-red-300/90 font-mono">
                Auto-reconnect #{reconnectInfo.attempt} scheduled in{' '}
                {Math.round(reconnectInfo.delayMs / 1000)}s...
              </p>
            )}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="ha-magicdns-host" className="block text-xs font-medium text-[#D0D3DA]">
              Tailscale MagicDNS Hostname (optional :port)
            </label>
            <input
              id="ha-magicdns-host"
              type="text"
              value={hostInput}
              onChange={(e) => setHostInput(e.target.value)}
              placeholder="homeassistant.tail12345.ts.net"
              autoComplete="off"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0C0E] border border-white/[0.12] text-sm text-[#F4F4F0] placeholder-[#6B7280] focus:outline-none focus:border-[#E5A93C]"
            />
            {previewUrl && (
              <p className="text-[11px] font-mono text-[#8E94A0] truncate">
                Secure endpoint: <span className="text-[#D0D3DA]">{previewUrl}</span>
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ha-llat-token" className="block text-xs font-medium text-[#D0D3DA]">
              Home Assistant Long-Lived Access Token
            </label>
            <div className="relative">
              <input
                id="ha-llat-token"
                type={showToken ? 'text' : 'password'}
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder={
                  hasSavedToken
                    ? 'Saved token on device (paste new token to replace)'
                    : 'eyJhbGciOiJIUzI1NiIsInR5cCI6...'
                }
                autoComplete="off"
                className="w-full pl-3.5 pr-10 py-2.5 rounded-lg bg-[#0B0C0E] border border-white/[0.12] text-sm text-[#F4F4F0] placeholder-[#6B7280] focus:outline-none focus:border-[#E5A93C]"
              />
              <button
                type="button"
                onClick={() => setShowToken((prev) => !prev)}
                aria-label={showToken ? 'Hide access token' : 'Show access token'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#8E94A0] hover:text-[#F4F4F0] cursor-pointer"
              >
                {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-[#8E94A0] flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-[#E5A93C] shrink-0" />
              Stored only in your browser localStorage and transmitted directly via wss://.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {(hasSavedToken || hostname) ? (
              <button
                type="button"
                onClick={clearCredentials}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#A1A6B0] hover:text-red-300 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear Saved Credentials
              </button>
            ) : (
              <span />
            )}

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#0B0C0E] bg-[#E5A93C] hover:bg-[#EEB955] rounded-lg transition-colors cursor-pointer"
            >
              {status === 'CONNECTED' ? 'Update & Reconnect' : 'Save & Connect'}
            </button>
          </div>
        </form>

        {/* Collapsible Tailscale + configuration.yaml Setup Hint */}
        <div className="border-t border-white/[0.08] pt-4">
          <button
            type="button"
            onClick={() => setShowSetupGuide((prev) => !prev)}
            className="w-full flex items-center justify-between text-xs font-medium text-[#D0D3DA] hover:text-[#E5A93C] transition-colors cursor-pointer"
          >
            <span>Home Assistant configuration.yaml &amp; Tailscale Serve checklist</span>
            <ChevronDown
              className={`w-4 h-4 transition-transform ${showSetupGuide ? 'rotate-180' : ''}`}
            />
          </button>

          {showSetupGuide && (
            <div className="mt-3 space-y-3 text-xs text-[#A1A6B0] bg-[#0B0C0E] border border-white/[0.08] rounded-xl p-4">
              <p>
                1. Terminate HTTPS/WSS in front of Home Assistant port <code className="text-[#F4F4F0]">8123</code>{' '}
                with Tailscale Serve:
              </p>
              <pre className="p-2.5 rounded-lg bg-[#13151A] text-[#E5A93C] font-mono text-[11px] overflow-x-auto">
                tailscale serve --bg 8123
              </pre>
              <p>
                2. Allow this app&apos;s origin and proxy headers in Home Assistant{' '}
                <code className="text-[#F4F4F0]">configuration.yaml</code>:
              </p>
              <pre className="p-2.5 rounded-lg bg-[#13151A] text-[#D0D3DA] font-mono text-[11px] overflow-x-auto">
{`http:
  use_x_forwarded_for: true
  trusted_proxies:
    - 127.0.0.1
    - ::1
  cors_allowed_origins:
    - ${typeof window !== 'undefined' ? window.location.origin : 'https://your-app-origin'}`}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
