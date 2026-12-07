import {ChangeEvent, FormEvent, useMemo, useRef, useState} from 'react';
import {
  AlertCircle,
  Download,
  Plus,
  Shield,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {useAuth} from '../context/AuthContext';
import {useHomeAssistant} from '../context/HomeAssistantContext';
import {AuthUser, UserFeatureFlags, UserRole} from '../types/auth';
import {
  DEFAULT_ENTITIES_BY_ROLE,
  DEFAULT_FEATURES_BY_ROLE,
  normalizeEntityPatterns,
  sanitizeFeaturesForRole,
} from '../utils/rbac';

const PRESET_PATTERNS = [
  'light.*',
  'switch.*',
  'climate.*',
  'fan.*',
  'scene.*',
  'lock.*',
  'cover.*',
  'sensor.*',
];

const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Admin',
  member: 'Member',
  viewer: 'Viewer (Read-Only)',
};

export function AdminUsersPage() {
  const {
    user: currentUser,
    users,
    inviteUser,
    updateUser,
    deleteUser,
    exportBackupJson,
    importBackupJson,
  } = useAuth();
  const {entities, openSettings, status: haStatus} = useHomeAssistant();

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState<UserRole>('member');
  const [inviteFeatures, setInviteFeatures] = useState<UserFeatureFlags>(
    DEFAULT_FEATURES_BY_ROLE.member,
  );
  const [inviteEntities, setInviteEntities] = useState<string[]>(DEFAULT_ENTITIES_BY_ROLE.member);
  const [customEntityInput, setCustomEntityInput] = useState('');

  const [editingEntitiesUserId, setEditingEntitiesUserId] = useState<string | null>(null);
  const [editingEntityDraft, setEditingEntityDraft] = useState('');
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackSuccess, setFeedbackSuccess] = useState<string | null>(null);
  const importRef = useRef<HTMLInputElement | null>(null);

  const discoveredEntityIds = useMemo(() => {
    return Object.keys(entities).sort((a, b) => a.localeCompare(b));
  }, [entities]);

  if (!currentUser || currentUser.role !== 'admin' || !currentUser.features.canManageUsers) {
    return (
      <div className="py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-[#13151A] border border-red-500/30 p-8 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-red-400 mx-auto" />
            <h1 className="font-display text-2xl font-bold text-[#F4F4F0]">Permission Denied</h1>
            <p className="text-sm text-[#A1A6B0]">
              User management and role permissions are restricted to Super Admin accounts.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const handleRoleSelectChange = (role: UserRole) => {
    setInviteRole(role);
    setInviteFeatures({...DEFAULT_FEATURES_BY_ROLE[role]});
    setInviteEntities([...DEFAULT_ENTITIES_BY_ROLE[role]]);
  };

  const toggleInviteEntityPattern = (pattern: string) => {
    const clean = pattern.trim().toLowerCase();
    if (!clean) return;
    setInviteEntities((prev) =>
      prev.includes(clean) ? prev.filter((item) => item !== clean) : [...prev, clean],
    );
  };

  const handleAddCustomInviteEntity = () => {
    const clean = customEntityInput.trim().toLowerCase();
    if (!clean) return;
    setInviteEntities((prev) => normalizeEntityPatterns([...prev, clean]));
    setCustomEntityInput('');
  };

  const handleInviteSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedbackError(null);
    setFeedbackSuccess(null);

    try {
      const created = await inviteUser({
        email: inviteEmail,
        name: inviteName,
        role: inviteRole,
        features: inviteFeatures,
        allowedEntities: inviteRole === 'admin' ? ['*'] : inviteEntities,
      });
      setInviteEmail('');
      setInviteName('');
      setFeedbackSuccess(
        `Invited ${created.email} (${ROLE_LABELS[created.role]}). They can now activate their account from the login screen.`,
      );
    } catch (err) {
      setFeedbackError(err instanceof Error ? err.message : 'Unable to invite user.');
    }
  };

  const handleUserRoleChange = async (targetUser: AuthUser, nextRole: UserRole) => {
    setFeedbackError(null);
    setFeedbackSuccess(null);
    try {
      await updateUser(targetUser.id, {
        role: nextRole,
        features: sanitizeFeaturesForRole(nextRole, DEFAULT_FEATURES_BY_ROLE[nextRole]),
        allowedEntities:
          nextRole === 'admin'
            ? ['*']
            : targetUser.allowedEntities.includes('*')
              ? DEFAULT_ENTITIES_BY_ROLE[nextRole]
              : targetUser.allowedEntities,
      });
    } catch (err) {
      setFeedbackError(err instanceof Error ? err.message : 'Unable to update role.');
    }
  };

  const handleToggleFeature = async (targetUser: AuthUser, key: keyof UserFeatureFlags) => {
    setFeedbackError(null);
    try {
      const nextFeatures = sanitizeFeaturesForRole(targetUser.role, {
        ...targetUser.features,
        [key]: !targetUser.features[key],
      });
      await updateUser(targetUser.id, {features: nextFeatures});
    } catch (err) {
      setFeedbackError(err instanceof Error ? err.message : 'Unable to update feature flag.');
    }
  };

  const handleToggleRevoke = async (targetUser: AuthUser) => {
    setFeedbackError(null);
    try {
      const nextStatus = targetUser.status === 'revoked' ? 'active' : 'revoked';
      await updateUser(targetUser.id, {status: nextStatus});
    } catch (err) {
      setFeedbackError(err instanceof Error ? err.message : 'Unable to update access status.');
    }
  };

  const handleRemoveUser = async (targetUser: AuthUser) => {
    setFeedbackError(null);
    try {
      await deleteUser(targetUser.id);
    } catch (err) {
      setFeedbackError(err instanceof Error ? err.message : 'Unable to remove user.');
    }
  };

  const handleAddEntityToExistingUser = async (targetUser: AuthUser, pattern: string) => {
    const clean = pattern.trim().toLowerCase();
    if (!clean) return;
    setFeedbackError(null);
    try {
      const nextList = normalizeEntityPatterns([...targetUser.allowedEntities, clean]);
      await updateUser(targetUser.id, {allowedEntities: nextList});
      setEditingEntityDraft('');
    } catch (err) {
      setFeedbackError(err instanceof Error ? err.message : 'Unable to add entity permission.');
    }
  };

  const handleRemoveEntityFromExistingUser = async (targetUser: AuthUser, pattern: string) => {
    setFeedbackError(null);
    try {
      const nextList = targetUser.allowedEntities.filter((p) => p !== pattern);
      await updateUser(targetUser.id, {allowedEntities: nextList});
    } catch (err) {
      setFeedbackError(err instanceof Error ? err.message : 'Unable to update allowed entities.');
    }
  };

  const handleExportJson = async () => {
    setFeedbackError(null);
    try {
      const json = await exportBackupJson();
      const blob = new Blob([json], {type: 'application/json'});
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `hjot-users-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      setFeedbackError(err instanceof Error ? err.message : 'Export failed.');
    }
  };

  const handleImportJson = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setFeedbackError(null);
    setFeedbackSuccess(null);
    try {
      const raw = await file.text();
      await importBackupJson(raw);
      setFeedbackSuccess('User registry restored from JSON backup.');
    } catch (err) {
      setFeedbackError(err instanceof Error ? err.message : 'Restore failed.');
    }
  };

  return (
    <div className="py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/[0.08]">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-wider text-[#E5A93C]">
              Super Admin RBAC Console
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F0]">
              Users &amp; WebSocket Permissions
            </h1>
            <p className="text-sm sm:text-base text-[#A1A6B0]">
              Invite household members or guests by email, scope which Home Assistant entities they
              can view or control, and manage Tailscale MagicDNS access.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={openSettings}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#D0D3DA] border border-white/15 hover:border-[#E5A93C]/60 rounded-lg transition-colors cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5 text-[#E5A93C]" />
              HA Bridge ({haStatus})
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#D0D3DA] border border-white/15 hover:border-white/30 rounded-lg transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export JSON
            </button>
            <input
              ref={importRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportJson}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => importRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#D0D3DA] border border-white/15 hover:border-white/30 rounded-lg transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Restore JSON
            </button>
          </div>
        </div>

        {feedbackError && (
          <div
            role="alert"
            className="rounded-xl bg-red-500/10 border border-red-500/30 p-4 text-sm text-red-200 flex items-center gap-2.5"
          >
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{feedbackError}</span>
          </div>
        )}

        {feedbackSuccess && (
          <div
            role="status"
            className="rounded-xl bg-[#E5A93C]/10 border border-[#E5A93C]/40 p-4 text-sm text-[#F4F4F0]"
          >
            {feedbackSuccess}
          </div>
        )}

        {/* Invite / Pre-register User Card */}
        <section className="rounded-2xl bg-[#13151A] border border-white/[0.08] p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-2.5">
            <UserPlus className="w-5 h-5 text-[#E5A93C]" />
            <h2 className="font-display text-xl font-bold text-[#F4F4F0]">
              Invite User by Email
            </h2>
          </div>

          <form onSubmit={handleInviteSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="invite-email" className="block text-xs font-medium text-[#D0D3DA]">
                  Email Address
                </label>
                <input
                  id="invite-email"
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="family@example.com"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0C0E] border border-white/[0.12] text-sm text-[#F4F4F0] placeholder-[#6B7280] focus:outline-none focus:border-[#E5A93C]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="invite-name" className="block text-xs font-medium text-[#D0D3DA]">
                  Name
                </label>
                <input
                  id="invite-name"
                  type="text"
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  placeholder="Guest or family member"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0C0E] border border-white/[0.12] text-sm text-[#F4F4F0] placeholder-[#6B7280] focus:outline-none focus:border-[#E5A93C]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="invite-role" className="block text-xs font-medium text-[#D0D3DA]">
                  Access Role
                </label>
                <select
                  id="invite-role"
                  value={inviteRole}
                  onChange={(e) => handleRoleSelectChange(e.target.value as UserRole)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0C0E] border border-white/[0.12] text-sm text-[#F4F4F0] focus:outline-none focus:border-[#E5A93C]"
                >
                  <option value="admin">Admin (Unrestricted)</option>
                  <option value="member">Member (Scoped Control)</option>
                  <option value="viewer">Viewer / Guest (Read-Only)</option>
                </select>
              </div>
            </div>

            {/* Granular Feature Flags */}
            <div className="space-y-2.5">
              <p className="text-xs font-medium text-[#D0D3DA]">Granular Feature Permissions</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <label className="flex items-center gap-2.5 p-3 rounded-lg bg-[#0B0C0E] border border-white/[0.08] text-xs text-[#D0D3DA] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inviteFeatures.canViewAnalytics}
                    onChange={(e) =>
                      setInviteFeatures((prev) => ({
                        ...prev,
                        canViewAnalytics: e.target.checked,
                      }))
                    }
                    className="accent-[#E5A93C]"
                  />
                  <span>canViewAnalytics</span>
                </label>

                <label
                  className={`flex items-center gap-2.5 p-3 rounded-lg bg-[#0B0C0E] border border-white/[0.08] text-xs ${
                    inviteRole === 'viewer'
                      ? 'text-[#6B7280] cursor-not-allowed'
                      : 'text-[#D0D3DA] cursor-pointer'
                  }`}
                >
                  <input
                    type="checkbox"
                    disabled={inviteRole === 'viewer'}
                    checked={inviteFeatures.canEditAutomations}
                    onChange={(e) =>
                      setInviteFeatures((prev) => ({
                        ...prev,
                        canEditAutomations: e.target.checked,
                      }))
                    }
                    className="accent-[#E5A93C]"
                  />
                  <span>canEditAutomations</span>
                </label>

                <label
                  className={`flex items-center gap-2.5 p-3 rounded-lg bg-[#0B0C0E] border border-white/[0.08] text-xs ${
                    inviteRole !== 'admin'
                      ? 'text-[#6B7280] cursor-not-allowed'
                      : 'text-[#D0D3DA] cursor-pointer'
                  }`}
                >
                  <input
                    type="checkbox"
                    disabled={inviteRole !== 'admin'}
                    checked={inviteFeatures.canManageSettings}
                    onChange={(e) =>
                      setInviteFeatures((prev) => ({
                        ...prev,
                        canManageSettings: e.target.checked,
                      }))
                    }
                    className="accent-[#E5A93C]"
                  />
                  <span>canManageSettings</span>
                </label>

                <label
                  className={`flex items-center gap-2.5 p-3 rounded-lg bg-[#0B0C0E] border border-white/[0.08] text-xs ${
                    inviteRole !== 'admin'
                      ? 'text-[#6B7280] cursor-not-allowed'
                      : 'text-[#D0D3DA] cursor-pointer'
                  }`}
                >
                  <input
                    type="checkbox"
                    disabled={inviteRole !== 'admin'}
                    checked={inviteFeatures.canManageUsers}
                    onChange={(e) =>
                      setInviteFeatures((prev) => ({
                        ...prev,
                        canManageUsers: e.target.checked,
                      }))
                    }
                    className="accent-[#E5A93C]"
                  />
                  <span>canManageUsers</span>
                </label>
              </div>
            </div>

            {/* Home Assistant Entity Whitelist */}
            {inviteRole === 'admin' ? (
              <p className="text-xs text-[#8E94A0]">
                Admin accounts have unrestricted WebSocket access (<code className="text-[#E5A93C]">*</code>) across all Home Assistant entities and services.
              </p>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <p className="text-xs font-medium text-[#D0D3DA]">
                    Allowed Home Assistant Entities / Domains
                  </p>
                  <span className="text-[11px] text-[#8E94A0]">
                    Supports exact entity_id (e.g. switch.living_room) or domain wildcard (e.g.
                    light.*)
                  </span>
                </div>

                {/* Quick Domain Presets */}
                <div className="flex flex-wrap gap-2">
                  {PRESET_PATTERNS.map((pattern) => {
                    const selected = inviteEntities.includes(pattern);
                    return (
                      <button
                        key={pattern}
                        type="button"
                        onClick={() => toggleInviteEntityPattern(pattern)}
                        className={`px-2.5 py-1.5 rounded-md font-mono text-xs border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#E5A93C] text-[#0B0C0E] border-[#E5A93C] font-semibold'
                            : 'bg-[#0B0C0E] text-[#A1A6B0] border-white/[0.1] hover:border-white/25'
                        }`}
                      >
                        {pattern}
                      </button>
                    );
                  })}
                </div>

                {/* Live HA Entities quick selector when connected */}
                {discoveredEntityIds.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[11px] text-[#8E94A0]">
                      Select from live Home Assistant entities ({discoveredEntityIds.length}{' '}
                      available):
                    </p>
                    <div className="max-h-32 overflow-y-auto flex flex-wrap gap-1.5 p-2.5 rounded-lg bg-[#0B0C0E] border border-white/[0.08]">
                      {discoveredEntityIds.slice(0, 60).map((entityId) => {
                        const selected = inviteEntities.includes(entityId.toLowerCase());
                        return (
                          <button
                            key={entityId}
                            type="button"
                            onClick={() => toggleInviteEntityPattern(entityId)}
                            className={`px-2 py-1 rounded text-[11px] font-mono border cursor-pointer ${
                              selected
                                ? 'bg-[#E5A93C]/20 text-[#E5A93C] border-[#E5A93C]/50'
                                : 'text-[#A1A6B0] border-white/[0.06] hover:border-white/20'
                            }`}
                          >
                            {entityId}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Custom pattern adder */}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={customEntityInput}
                    onChange={(e) => setCustomEntityInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCustomInviteEntity();
                      }
                    }}
                    placeholder="Add custom entity_id (e.g. switch.geyser_master)"
                    className="flex-1 px-3.5 py-2 rounded-lg bg-[#0B0C0E] border border-white/[0.12] text-xs font-mono text-[#F4F4F0] placeholder-[#6B7280] focus:outline-none focus:border-[#E5A93C]"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomInviteEntity}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-xs font-medium text-[#F4F4F0] border border-white/15 hover:border-white/30 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>

                {inviteEntities.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {inviteEntities.map((pat) => (
                      <span
                        key={pat}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#0B0C0E] border border-white/[0.12] font-mono text-[11px] text-[#D0D3DA]"
                      >
                        {pat}
                        <button
                          type="button"
                          aria-label={`Remove ${pat}`}
                          onClick={() => toggleInviteEntityPattern(pat)}
                          className="text-[#8E94A0] hover:text-red-300 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#0B0C0E] bg-[#E5A93C] hover:bg-[#EEB955] rounded-lg transition-colors cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                Pre-Register &amp; Invite Email
              </button>
            </div>
          </form>
        </section>

        {/* Registered & Invited Users List */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Users className="w-5 h-5 text-[#E5A93C]" />
              <h2 className="font-display text-xl font-bold text-[#F4F4F0]">
                Registered Accounts ({users.length})
              </h2>
            </div>
          </div>

          <div className="space-y-4">
            {users.map((item) => {
              const isSelf = item.id === currentUser.id;
              const isEditingEntities = editingEntitiesUserId === item.id;

              return (
                <article
                  key={item.id}
                  className="rounded-xl bg-[#13151A] border border-white/[0.08] p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/[0.06]">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-display text-base font-semibold text-[#F4F4F0]">
                          {item.name}
                        </h3>
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-mono uppercase ${
                            item.status === 'active'
                              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                              : item.status === 'invited'
                                ? 'bg-[#E5A93C]/15 text-[#E5A93C] border border-[#E5A93C]/30'
                                : 'bg-red-500/15 text-red-300 border border-red-500/30'
                          }`}
                        >
                          {item.status}
                        </span>
                        {isSelf && (
                          <span className="text-[11px] font-mono text-[#8E94A0]">(You)</span>
                        )}
                      </div>
                      <p className="font-mono text-xs text-[#A1A6B0]">{item.email}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <select
                        aria-label={`Role for ${item.email}`}
                        value={item.role}
                        onChange={(e) => handleUserRoleChange(item, e.target.value as UserRole)}
                        className="px-3 py-1.5 rounded-lg bg-[#0B0C0E] border border-white/[0.12] text-xs text-[#F4F4F0] focus:outline-none focus:border-[#E5A93C]"
                      >
                        <option value="admin">Admin</option>
                        <option value="member">Member</option>
                        <option value="viewer">Viewer (Read-Only)</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => handleToggleRevoke(item)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          item.status === 'revoked'
                            ? 'text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/10'
                            : 'text-[#D0D3DA] border-white/15 hover:border-red-400/50 hover:text-red-300'
                        }`}
                      >
                        {item.status === 'revoked' ? 'Restore Access' : 'Revoke Access'}
                      </button>

                      {!isSelf && (
                        <button
                          type="button"
                          onClick={() => handleRemoveUser(item)}
                          aria-label={`Remove ${item.email}`}
                          className="p-2 rounded-lg text-[#8E94A0] hover:text-red-300 hover:bg-red-500/10 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Feature flags row */}
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="text-[#8E94A0] font-medium mr-1">Features:</span>
                    {(
                      [
                        ['canViewAnalytics', 'Analytics'],
                        ['canEditAutomations', 'Automations'],
                        ['canManageSettings', 'HA Settings'],
                        ['canManageUsers', 'Manage Users'],
                      ] as [keyof UserFeatureFlags, string][]
                    ).map(([flagKey, flagLabel]) => {
                      const locked =
                        (item.role === 'viewer' && flagKey !== 'canViewAnalytics') ||
                        (item.role === 'member' &&
                          (flagKey === 'canManageSettings' || flagKey === 'canManageUsers')) ||
                        (item.role === 'admin' && flagKey === 'canManageUsers');

                      return (
                        <label
                          key={flagKey}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#0B0C0E] border border-white/[0.08] ${
                            locked
                              ? 'opacity-50 cursor-not-allowed'
                              : 'cursor-pointer hover:border-white/20'
                          }`}
                        >
                          <input
                            type="checkbox"
                            disabled={locked}
                            checked={item.features[flagKey]}
                            onChange={() => handleToggleFeature(item, flagKey)}
                            className="accent-[#E5A93C]"
                          />
                          <span className="text-[#D0D3DA]">{flagLabel}</span>
                        </label>
                      );
                    })}
                  </div>

                  {/* Allowed Home Assistant entities */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#8E94A0]">
                        Home Assistant Entity Scope:
                      </span>
                      {item.role !== 'admin' && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingEntitiesUserId(isEditingEntities ? null : item.id);
                            setEditingEntityDraft('');
                          }}
                          className="text-xs text-[#E5A93C] hover:text-[#EEB955] font-medium cursor-pointer"
                        >
                          {isEditingEntities ? 'Done' : '+ Edit Entities'}
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {item.allowedEntities.length === 0 ? (
                        <span className="text-xs text-[#6B7280]">
                          No entities assigned (dashboard empty until assigned)
                        </span>
                      ) : (
                        item.allowedEntities.map((pat) => (
                          <span
                            key={pat}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#0B0C0E] border border-white/[0.1] font-mono text-[11px] text-[#D0D3DA]"
                          >
                            {pat}
                            {item.role !== 'admin' && (
                              <button
                                type="button"
                                aria-label={`Remove ${pat} from ${item.email}`}
                                onClick={() => handleRemoveEntityFromExistingUser(item, pat)}
                                className="text-[#8E94A0] hover:text-red-300 cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            )}
                          </span>
                        ))
                      )}
                    </div>

                    {isEditingEntities && item.role !== 'admin' && (
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="text"
                          value={editingEntityDraft}
                          onChange={(e) => setEditingEntityDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              void handleAddEntityToExistingUser(item, editingEntityDraft);
                            }
                          }}
                          placeholder="e.g. switch.living_room or climate.*"
                          className="flex-1 px-3 py-1.5 rounded-lg bg-[#0B0C0E] border border-white/[0.12] text-xs font-mono text-[#F4F4F0] placeholder-[#6B7280] focus:outline-none focus:border-[#E5A93C]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            void handleAddEntityToExistingUser(item, editingEntityDraft)
                          }
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#0B0C0E] bg-[#E5A93C] hover:bg-[#EEB955] cursor-pointer"
                        >
                          Add Pattern
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
