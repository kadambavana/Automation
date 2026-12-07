import {ChangeEvent, FormEvent, useRef, useState} from 'react';
import {
  AlertCircle,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Upload,
  UserCheck,
} from 'lucide-react';
import {useAuth} from '../context/AuthContext';

type AuthMode = 'signin' | 'activate';

export function AuthGate() {
  const {hasAnyUsers, login, registerFirstAdmin, activateInvitedUser, importBackupJson} =
    useAuth();

  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isFirstTimeSetup = !hasAnyUsers;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    if ((isFirstTimeSetup || mode === 'activate') && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      if (isFirstTimeSetup) {
        await registerFirstAdmin(email, name, password);
      } else if (mode === 'activate') {
        await activateInvitedUser(email, name, password);
      } else {
        await login(email, password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRestoreFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError(null);
    setSubmitting(true);
    try {
      const text = await file.text();
      await importBackupJson(text);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to restore backup file.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0C0E] text-[#F4F4F0] flex flex-col justify-center px-4 py-12">
      <div className="w-full max-w-md mx-auto space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center px-4 py-2 border-[5px] border-[#060505] font-[Arial] text-[29px] text-[#d9d1d3] tracking-tight">
            hjot
          </div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#E5A93C]">
            Bengaluru Smart Living · Access Control
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F4F0]">
            {isFirstTimeSetup
              ? 'First-Time Super Admin Setup'
              : mode === 'activate'
                ? 'Activate Invited Account'
                : 'Sign in to your home portal'}
          </h1>
          <p className="text-sm text-[#A1A6B0]">
            {isFirstTimeSetup
              ? 'No users are registered yet. The first email registered automatically becomes the primary Super Admin.'
              : mode === 'activate'
                ? 'Set a password for an email address pre-registered by your home Administrator.'
                : 'Sign in with your email to access scoped Home Assistant controls and scenes.'}
          </p>
        </div>

        {/* Auth Card */}
        <div className="rounded-2xl bg-[#13151A] border border-white/[0.08] p-6 sm:p-8 shadow-2xl space-y-6">
          {isFirstTimeSetup ? (
            <div className="rounded-xl bg-[#E5A93C]/10 border border-[#E5A93C]/30 p-3.5 flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-[#E5A93C] shrink-0 mt-0.5" />
              <p className="text-xs text-[#F4F4F0] leading-relaxed">
                <strong>Primary Admin Bootstrap:</strong> Full access to Tailscale MagicDNS
                settings, user invitations, and all Home Assistant entities will be granted to this
                account.
              </p>
            </div>
          ) : (
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#0B0C0E] border border-white/[0.08]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signin'}
                onClick={() => {
                  setMode('signin');
                  setError(null);
                }}
                className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  mode === 'signin'
                    ? 'bg-[#E5A93C] text-[#0B0C0E] font-semibold'
                    : 'text-[#A1A6B0] hover:text-[#F4F4F0]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'activate'}
                onClick={() => {
                  setMode('activate');
                  setError(null);
                }}
                className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  mode === 'activate'
                    ? 'bg-[#E5A93C] text-[#0B0C0E] font-semibold'
                    : 'text-[#A1A6B0] hover:text-[#F4F4F0]'
                }`}
              >
                Activate Invite
              </button>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-red-500/10 border border-red-500/30 p-3.5 flex items-start gap-2.5 text-xs text-red-200"
            >
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="auth-email" className="block text-xs font-medium text-[#D0D3DA]">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8E94A0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  autoComplete="email"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-lg bg-[#0B0C0E] border border-white/[0.12] text-sm text-[#F4F4F0] placeholder-[#6B7280] focus:outline-none focus:border-[#E5A93C]"
                />
              </div>
            </div>

            {(isFirstTimeSetup || mode === 'activate') && (
              <div className="space-y-1.5">
                <label htmlFor="auth-name" className="block text-xs font-medium text-[#D0D3DA]">
                  Display Name
                </label>
                <div className="relative">
                  <UserCheck className="w-4 h-4 text-[#8E94A0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isFirstTimeSetup ? 'Homeowner / Admin' : 'Your name'}
                    autoComplete="name"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-lg bg-[#0B0C0E] border border-white/[0.12] text-sm text-[#F4F4F0] placeholder-[#6B7280] focus:outline-none focus:border-[#E5A93C]"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="auth-password" className="block text-xs font-medium text-[#D0D3DA]">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8E94A0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={isFirstTimeSetup || mode === 'activate' ? 8 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    isFirstTimeSetup || mode === 'activate'
                      ? 'Minimum 8 characters'
                      : 'Enter your password'
                  }
                  autoComplete={isFirstTimeSetup ? 'new-password' : 'current-password'}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-lg bg-[#0B0C0E] border border-white/[0.12] text-sm text-[#F4F4F0] placeholder-[#6B7280] focus:outline-none focus:border-[#E5A93C]"
                />
              </div>
            </div>

            {(isFirstTimeSetup || mode === 'activate') && (
              <div className="space-y-1.5">
                <label
                  htmlFor="auth-confirm-password"
                  className="block text-xs font-medium text-[#D0D3DA]"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#8E94A0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-confirm-password"
                    type="password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    autoComplete="new-password"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-lg bg-[#0B0C0E] border border-white/[0.12] text-sm text-[#F4F4F0] placeholder-[#6B7280] focus:outline-none focus:border-[#E5A93C]"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-lg text-sm font-semibold text-[#0B0C0E] bg-[#E5A93C] hover:bg-[#EEB955] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {isFirstTimeSetup
                ? 'Create Super Admin Account'
                : mode === 'activate'
                  ? 'Set Password & Sign In'
                  : 'Sign In'}
            </button>
          </form>

          {isFirstTimeSetup && (
            <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between gap-3">
              <span className="text-xs text-[#8E94A0]">Moving from another device?</span>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleRestoreFile}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E5A93C] hover:text-[#EEB955] cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Restore Users JSON
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
