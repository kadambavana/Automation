import {useMemo, useState} from 'react';
import {
  Activity,
  AlertCircle,
  Eye,
  Fan,
  Flame,
  Lightbulb,
  Loader2,
  Lock,
  Power,
  Settings2,
  Thermometer,
  Unlock,
} from 'lucide-react';
import {useHomeAssistant} from '../context/HomeAssistantContext';
import {useAuth} from '../context/AuthContext';
import {HaEntityState} from '../types/homeAssistant';

type FilterTab = 'all' | 'switches' | 'lights' | 'climate' | 'scenes';

const CONTROLLABLE_DOMAINS = new Set([
  'switch',
  'light',
  'climate',
  'fan',
  'lock',
  'cover',
  'scene',
  'input_boolean',
]);

function getDomain(entityId: string): string {
  const idx = entityId.indexOf('.');
  return idx === -1 ? '' : entityId.slice(0, idx);
}

function getDisplayName(entity: HaEntityState): string {
  const friendly = entity.attributes.friendly_name;
  if (typeof friendly === 'string' && friendly.trim()) {
    return friendly.trim();
  }
  return entity.entity_id.split('.').slice(1).join('.').replace(/_/g, ' ');
}

function isEntityActive(entity: HaEntityState): boolean {
  const domain = getDomain(entity.entity_id);
  const state = entity.state.toLowerCase();
  if (domain === 'lock') return state === 'locked';
  if (domain === 'cover') return state === 'open' || state === 'opening';
  if (domain === 'climate') return state !== 'off' && state !== 'unavailable' && state !== 'unknown';
  return state === 'on';
}

interface LiveHomeControlSectionProps {
  onNotify?: (payload: {title: string; description: string}) => void;
}

export function LiveHomeControlSection({onNotify}: LiveHomeControlSectionProps) {
  const {user} = useAuth();
  const {status, error, hostname, entities, openSettings, reconnectNow, callService} =
    useHomeAssistant();
  const [filter, setFilter] = useState<FilterTab>('all');
  const [pendingEntityId, setPendingEntityId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const isAdmin = user?.role === 'admin';
  const isViewer = user?.role === 'viewer';
  const canManageSettings = Boolean(isAdmin && user?.features.canManageSettings);
  const canViewAnalytics = Boolean(user?.features.canViewAnalytics);
  const canRunScenes = Boolean(!isViewer && user?.features.canEditAutomations);

  const controllableEntities = useMemo(() => {
    return Object.values(entities)
      .filter((entity) => {
        const domain = getDomain(entity.entity_id);
        return (
          (CONTROLLABLE_DOMAINS.has(domain) || (isViewer && domain === 'sensor')) &&
          entity.state !== 'unavailable'
        );
      })
      .sort((a, b) => getDisplayName(a).localeCompare(getDisplayName(b)));
  }, [entities, isViewer]);

  const sensorHighlights = useMemo(() => {
    if (!canViewAnalytics) return [];
    return Object.values(entities)
      .filter((entity) => {
        if (getDomain(entity.entity_id) !== 'sensor') return false;
        const dc = entity.attributes.device_class;
        return dc === 'temperature' || dc === 'humidity' || dc === 'power';
      })
      .slice(0, 4);
  }, [entities, canViewAnalytics]);

  const filteredEntities = useMemo(() => {
    return controllableEntities
      .filter((entity) => {
        const domain = getDomain(entity.entity_id);
        if (filter === 'switches') return domain === 'switch' || domain === 'input_boolean';
        if (filter === 'lights') return domain === 'light';
        if (filter === 'climate') return domain === 'climate' || domain === 'fan';
        if (filter === 'scenes') return domain === 'scene';
        return true;
      })
      .slice(0, 12);
  }, [controllableEntities, filter]);

  const handleEntityAction = async (entity: HaEntityState) => {
    if (isViewer) return;

    const domain = getDomain(entity.entity_id);
    setPendingEntityId(entity.entity_id);
    setActionError(null);

    try {
      if (domain === 'scene') {
        await callService('scene', 'turn_on', undefined, {entity_id: entity.entity_id});
      } else if (domain === 'lock') {
        const nextService = entity.state === 'locked' ? 'unlock' : 'lock';
        await callService('lock', nextService, undefined, {entity_id: entity.entity_id});
      } else if (domain === 'cover') {
        const nextService = entity.state === 'open' ? 'close_cover' : 'open_cover';
        await callService('cover', nextService, undefined, {entity_id: entity.entity_id});
      } else if (domain === 'climate') {
        const isOff = entity.state === 'off';
        const modes = Array.isArray(entity.attributes.hvac_modes)
          ? entity.attributes.hvac_modes
          : [];
        const preferredMode =
          modes.find((m) => m === 'cool' || m === 'auto' || m === 'heat_cool') ?? 'cool';
        await callService(
          'climate',
          isOff ? 'set_hvac_mode' : 'turn_off',
          isOff ? {hvac_mode: preferredMode} : undefined,
          {entity_id: entity.entity_id},
        );
      } else {
        await callService(domain, 'toggle', undefined, {entity_id: entity.entity_id});
      }

      onNotify?.({
        title: getDisplayName(entity),
        description:
          domain === 'scene'
            ? 'Scene triggered on Home Assistant.'
            : 'Command acknowledged by Home Assistant.',
      });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to send command.');
    } finally {
      setPendingEntityId(null);
    }
  };

  if (status !== 'CONNECTED') {
    return (
      <section className="border-b border-white/[0.08] bg-[#0E1014]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="rounded-xl bg-[#13151A] border border-white/[0.08] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3">
              {status === 'ERROR' ? (
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5 sm:mt-0" />
              ) : (
                <Activity className="w-4 h-4 text-[#E5A93C] shrink-0 mt-0.5 sm:mt-0" />
              )}
              <div className="space-y-0.5">
                <p className="text-sm font-medium text-[#F4F4F0]">
                  {status === 'ERROR'
                    ? 'Home Assistant Tailscale connection needs attention'
                    : status === 'CONNECTING' || status === 'AUTHENTICATING'
                      ? `Connecting to ${hostname || 'Home Assistant'} via Tailscale MagicDNS...`
                      : 'Remote Appliance Control via Tailscale MagicDNS'}
                </p>
                <p className="text-xs text-[#8E94A0]">
                  {error
                    ? error
                    : canManageSettings
                      ? 'Link your Home Assistant hub to switch your geyser, AC, and lights securely from your car or anywhere.'
                      : 'Waiting for Administrator to link the Home Assistant Tailscale MagicDNS bridge.'}
                </p>
              </div>
            </div>

            {canManageSettings && (
              <div className="flex items-center gap-2.5 shrink-0">
                {status === 'ERROR' && hostname && (
                  <button
                    type="button"
                    onClick={reconnectNow}
                    className="px-3.5 py-2 text-xs font-medium text-[#D0D3DA] border border-white/15 hover:border-white/30 rounded-lg transition-colors cursor-pointer"
                  >
                    Retry
                  </button>
                )}
                <button
                  type="button"
                  onClick={openSettings}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0B0C0E] bg-[#E5A93C] hover:bg-[#EEB955] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Settings2 className="w-3.5 h-3.5" />
                  {hostname ? 'Connection Settings' : 'Connect Home Assistant'}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12 border-b border-white/[0.08] bg-[#0B0C0E]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400" aria-hidden="true" />
              <p className="text-xs font-medium uppercase tracking-wider text-[#E5A93C]">
                Live via Tailscale MagicDNS · {hostname}
              </p>
              {isViewer && (
                <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#A1A6B0] border border-white/10 px-2 py-0.5 rounded">
                  <Eye className="w-3 h-3" />
                  Read-Only Viewer
                </span>
              )}
            </div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#F4F4F0]">
              {isViewer ? 'Live Home Status (Read-Only)' : 'Live Home Control'}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#13151A] border border-white/[0.08] rounded-lg">
              {(
                [
                  {id: 'all', label: 'All'},
                  {id: 'switches', label: 'Switches & Geyser'},
                  {id: 'lights', label: 'Lights'},
                  {id: 'climate', label: 'Climate & AC'},
                  {id: 'scenes', label: 'Scenes'},
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    filter === tab.id
                      ? 'bg-[#E5A93C] text-[#0B0C0E] font-semibold'
                      : 'text-[#A1A6B0] hover:text-[#F4F4F0]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {canManageSettings && (
              <button
                type="button"
                onClick={openSettings}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#D0D3DA] border border-white/15 hover:border-white/30 rounded-lg transition-colors cursor-pointer"
              >
                <Settings2 className="w-3.5 h-3.5" />
                Settings
              </button>
            )}
          </div>
        </div>

        {sensorHighlights.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {sensorHighlights.map((sensor) => (
              <div
                key={sensor.entity_id}
                className="px-4 py-3 rounded-xl bg-[#13151A] border border-white/[0.08] flex items-center justify-between gap-3"
              >
                <span className="text-xs text-[#A1A6B0] truncate">{getDisplayName(sensor)}</span>
                <span className="font-mono text-sm font-semibold text-[#F4F4F0] tabular-nums shrink-0">
                  {sensor.state}
                  {sensor.attributes.unit_of_measurement
                    ? ` ${String(sensor.attributes.unit_of_measurement)}`
                    : ''}
                </span>
              </div>
            ))}
          </div>
        )}

        {actionError && (
          <p
            role="alert"
            className="text-xs text-red-300 bg-red-500/10 border border-red-500/25 rounded-lg px-4 py-2.5"
          >
            {actionError}
          </p>
        )}

        {filteredEntities.length === 0 ? (
          <div className="rounded-xl bg-[#13151A] border border-white/[0.08] p-6 text-sm text-[#A1A6B0]">
            Connected to Home Assistant, but no permitted entities matched your account scope or
            this filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredEntities.map((entity) => {
              const domain = getDomain(entity.entity_id);
              const active = isEntityActive(entity);
              const isPending = pendingEntityId === entity.entity_id;
              const name = getDisplayName(entity);
              const isGeyserOrHeater = /geyser|heater|boiler/i.test(`${name} ${entity.entity_id}`);
              const isReadOnlyEntity =
                isViewer || domain === 'sensor' || (domain === 'scene' && !canRunScenes);

              const Icon =
                domain === 'light'
                  ? Lightbulb
                  : domain === 'climate'
                    ? Thermometer
                    : domain === 'fan'
                      ? Fan
                      : domain === 'lock'
                        ? active
                          ? Lock
                          : Unlock
                        : isGeyserOrHeater
                          ? Flame
                          : Power;

              const cardBody = (
                <>
                  <div className="min-w-0 space-y-1">
                    <p className="text-sm font-medium text-[#F4F4F0] truncate">{name}</p>
                    <p className="font-mono text-[11px] text-[#8E94A0] truncate">
                      {entity.entity_id}
                    </p>
                    <p
                      className={`text-xs font-medium pt-1 ${
                        active ? 'text-[#E5A93C]' : 'text-[#8E94A0]'
                      }`}
                    >
                      {domain === 'scene'
                        ? isReadOnlyEntity
                          ? 'Scene (Read-Only)'
                          : 'Tap to activate'
                        : domain === 'climate' && entity.attributes.current_temperature !== undefined
                          ? `${entity.state} · ${String(entity.attributes.current_temperature)}°`
                          : domain === 'sensor' && entity.attributes.unit_of_measurement
                            ? `${entity.state} ${String(entity.attributes.unit_of_measurement)}`
                            : entity.state.toUpperCase()}
                    </p>
                  </div>

                  <span
                    className={`w-9 h-9 rounded-lg inline-flex items-center justify-center shrink-0 ${
                      active
                        ? 'bg-[#E5A93C] text-[#0B0C0E]'
                        : 'bg-[#0B0C0E] text-[#A1A6B0] border border-white/[0.08]'
                    }`}
                  >
                    {isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Icon className="w-4 h-4" />
                    )}
                  </span>
                </>
              );

              if (isReadOnlyEntity) {
                return (
                  <div
                    key={entity.entity_id}
                    aria-label={`${name}: ${entity.state} (read-only)`}
                    className={`p-4 rounded-xl border flex items-start justify-between gap-3 ${
                      active
                        ? 'bg-[#181B22] border-[#E5A93C]/35'
                        : 'bg-[#13151A] border-white/[0.08]'
                    }`}
                  >
                    {cardBody}
                  </div>
                );
              }

              return (
                <button
                  key={entity.entity_id}
                  type="button"
                  disabled={isPending}
                  onClick={() => handleEntityAction(entity)}
                  className={`text-left p-4 rounded-xl border transition-all cursor-pointer disabled:opacity-60 flex items-start justify-between gap-3 ${
                    active
                      ? 'bg-[#181B22] border-[#E5A93C]/50'
                      : 'bg-[#13151A] border-white/[0.08] hover:border-white/20'
                  }`}
                >
                  {cardBody}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
