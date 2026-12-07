import {useMemo, useState} from 'react';
import {ArrowRight, Check, Loader2, Play} from 'lucide-react';
import {PageId} from '../types';
import {AUTOMATION_SCENES, SERVICE_PILLARS} from '../data/content';
import {FaqSection} from '../components/FaqSection';
import {useHomeAssistant} from '../context/HomeAssistantContext';
import {useAuth} from '../context/AuthContext';

interface ServicesPageProps {
  onNavigate: (page: PageId) => void;
  onNotify?: (payload: {title: string; description: string}) => void;
}

export function ServicesPage({onNavigate, onNotify}: ServicesPageProps) {
  const [activeSceneId, setActiveSceneId] = useState<string>(AUTOMATION_SCENES[0].id);
  const [triggeringSceneId, setTriggeringSceneId] = useState<string | null>(null);
  const [sceneFeedback, setSceneFeedback] = useState<string | null>(null);
  const {status, entities, callService} = useHomeAssistant();
  const {user} = useAuth();
  const canRunAutomations = Boolean(
    user && user.role !== 'viewer' && user.features.canEditAutomations,
  );

  const activeScene =
    AUTOMATION_SCENES.find((scene) => scene.id === activeSceneId) ?? AUTOMATION_SCENES[0];

  const liveSceneEntities = useMemo(() => {
    return Object.values(entities).filter((e) => e.entity_id.startsWith('scene.'));
  }, [entities]);

  const matchedLiveScene = useMemo(() => {
    if (liveSceneEntities.length === 0) return null;
    const needle = activeScene.name.toLowerCase();
    return (
      liveSceneEntities.find((e) => {
        const friendly = String(e.attributes.friendly_name ?? '').toLowerCase();
        return (
          e.entity_id.toLowerCase().includes(needle) ||
          friendly.includes(needle)
        );
      }) ?? null
    );
  }, [liveSceneEntities, activeScene.name]);

  const handleTriggerLiveScene = async (entityId: string, label: string) => {
    setTriggeringSceneId(entityId);
    setSceneFeedback(null);
    try {
      await callService('scene', 'turn_on', undefined, {entity_id: entityId});
      onNotify?.({
        title: `${label} Activated`,
        description: `Triggered ${entityId} via Home Assistant.`,
      });
    } catch (err) {
      setSceneFeedback(err instanceof Error ? err.message : 'Unable to trigger scene.');
    } finally {
      setTriggeringSceneId(null);
    }
  };

  return (
    <div className="py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-white/[0.08]">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-wider text-[#E5A93C]">
              Turnkey Engineering Services
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F0] text-balance">
              Assessment, wiring, scene programming, and annual care.
            </h1>
            <p className="text-sm sm:text-base text-[#A1A6B0] leading-relaxed">
              Whether you are pouring concrete for a new villa in Devanahalli or upgrading an
              occupied apartment in Indiranagar, hjot delivers disciplined electrical and network
              execution from day one.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('enquiry')}
            className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#0B0C0E] bg-[#E5A93C] hover:bg-[#EEB955] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Book Home Assessment
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* 4 Service Pillars */}
        <section aria-label="Detailed Service Breakdown" className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SERVICE_PILLARS.map((pillar) => (
            <div
              key={pillar.number}
              className="p-7 rounded-xl bg-[#13151A] border border-white/[0.08] flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-[#8E94A0]">
                  <span className="font-mono text-[#E5A93C] tabular-nums">{pillar.number}.</span>
                  <span>{pillar.idealFor}</span>
                </div>
                <h2 className="font-display text-xl font-bold text-[#F4F4F0]">{pillar.title}</h2>
                <p className="text-sm text-[#A1A6B0] leading-relaxed">{pillar.summary}</p>
              </div>

              <ul className="space-y-2.5 pt-4 border-t border-white/[0.06]">
                {pillar.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[#D0D3DA]">
                    <Check className="w-4 h-4 text-[#E5A93C] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        {/* New Construction vs Existing Home Retrofit Comparison */}
        <section className="rounded-xl bg-[#13151A] border border-white/[0.08] p-7 sm:p-10 space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium uppercase tracking-wider text-[#E5A93C]">
              Project Stage Architecture
            </p>
            <h2 className="font-display text-2xl font-bold text-[#F4F4F0]">
              New Construction vs. Zero-Chisel Retrofit
            </h2>
            <p className="text-sm text-[#A1A6B0]">
              We tailor our hardware topology to your electrical readiness so you never pay for
              unnecessary civil work.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-2">
            <div className="p-6 rounded-xl bg-[#0B0C0E] border border-white/[0.08] space-y-4">
              <h3 className="font-display text-lg font-semibold text-[#F4F4F0]">
                New Construction &amp; Full Renovation
              </h3>
              <p className="text-sm text-[#A1A6B0] leading-relaxed">
                Ideal during electrical piping or interior woodwork stages. We collaborate directly
                with your architect and electrical contractor.
              </p>
              <div className="space-y-2 text-sm text-[#D0D3DA] pt-2">
                <p>— Neutral wire drawn to every switchboard for full load stability</p>
                <p>— Deep 55mm modular back-boxes and concealed Cat6 access-point drops</p>
                <p>— Dedicated DALI dimming drivers and motorized curtain power points</p>
              </div>
            </div>

            <div className="p-6 rounded-xl bg-[#0B0C0E] border border-white/[0.08] space-y-4">
              <h3 className="font-display text-lg font-semibold text-[#F4F4F0]">
                Occupied Apartment &amp; Villa Retrofit
              </h3>
              <p className="text-sm text-[#A1A6B0] leading-relaxed">
                Designed for ready-to-move-in or currently occupied Bengaluru homes where walls are
                already painted and finished.
              </p>
              <div className="space-y-2 text-sm text-[#D0D3DA] pt-2">
                <p>— Zero wall chiseling, dust-free installation completed in 1 day</p>
                <p>— Concealed Zigbee modules or drop-in glass panels matching standard boxes</p>
                <p>— Existing physical switches keep working normally alongside app/voice</p>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Custom Automation Scenes Explorer */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wider text-[#E5A93C]">
                Custom Automation Scenes
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F4F4F0]">
                Explore how one tap coordinates your entire home.
              </h2>
            </div>

            {/* Interactive Scene Tabs */}
            <div
              role="tablist"
              aria-label="Automation scenes"
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#13151A] border border-white/[0.08] rounded-lg"
            >
              {AUTOMATION_SCENES.map((scene) => {
                const isActive = scene.id === activeScene.id;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveSceneId(scene.id)}
                    className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#E5A93C] text-[#0B0C0E] font-semibold'
                        : 'text-[#A1A6B0] hover:text-[#F4F4F0]'
                    }`}
                  >
                    {scene.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl bg-[#13151A] border border-white/[0.08] p-7 sm:p-9 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
              <div className="space-y-1.5">
                <p className="font-mono text-xs text-[#E5A93C]">{activeScene.triggerLabel}</p>
                <h3 className="font-display text-2xl font-bold text-[#F4F4F0]">
                  {activeScene.name} Scene
                </h3>
                <p className="text-sm text-[#A1A6B0]">{activeScene.summary}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                {status === 'CONNECTED' && matchedLiveScene && canRunAutomations && (
                  <button
                    type="button"
                    disabled={triggeringSceneId === matchedLiveScene.entity_id}
                    onClick={() =>
                      handleTriggerLiveScene(
                        matchedLiveScene.entity_id,
                        String(matchedLiveScene.attributes.friendly_name ?? activeScene.name),
                      )
                    }
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0B0C0E] bg-[#E5A93C] hover:bg-[#EEB955] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {triggeringSceneId === matchedLiveScene.entity_id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Play className="w-3.5 h-3.5" />
                    )}
                    Run {String(matchedLiveScene.attributes.friendly_name ?? activeScene.name)}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onNavigate('enquiry')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#F4F4F0] border border-white/15 hover:border-[#E5A93C]/60 hover:text-[#E5A93C] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Customize this scene for my home
                </button>
              </div>
            </div>

            {sceneFeedback && (
              <p role="alert" className="text-xs text-red-300 bg-red-500/10 border border-red-500/25 rounded-lg px-3.5 py-2">
                {sceneFeedback}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {activeScene.actions.map((action) => (
                <div
                  key={action.system}
                  className="p-4 rounded-lg bg-[#0B0C0E] border border-white/[0.07] space-y-2"
                >
                  <p className="text-xs font-semibold text-[#E5A93C]">{action.system}</p>
                  <p className="text-sm text-[#D0D3DA] leading-relaxed">{action.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Installation FAQ */}
        <FaqSection onNavigate={onNavigate} embedded />

        {/* Bottom CTA */}
        <div className="rounded-xl bg-[#13151A] border border-white/[0.08] p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h2 className="font-display text-xl font-bold text-[#F4F4F0]">
              Need a wiring review or AMC quote for your residence?
            </h2>
            <p className="text-sm text-[#A1A6B0]">
              Book a site walkthrough with our Bengaluru engineering team within 48 hours.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('enquiry')}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#0B0C0E] bg-[#E5A93C] hover:bg-[#EEB955] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Request Site Assessment
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
