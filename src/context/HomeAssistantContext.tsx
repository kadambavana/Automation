import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  HaCallServiceTarget,
  HaConnectionConfig,
  HaConnectionStatus,
  HaEntityState,
} from '../types/homeAssistant';
import {HomeAssistantWsClient} from '../services/homeAssistantWs';
import {useAuth} from './AuthContext';
import {canCallHaService, isEntityAllowed} from '../utils/rbac';

const STORAGE_KEY = 'hjot_ha_magicdns_config';

interface StoredConfig {
  hostname: string;
  token: string;
}

function loadInitialConfig(): StoredConfig | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredConfig>;
      if (typeof parsed.hostname === 'string' && typeof parsed.token === 'string') {
        if (parsed.hostname.trim() && parsed.token.trim()) {
          return {hostname: parsed.hostname.trim(), token: parsed.token.trim()};
        }
      }
    }
  } catch {
    // Ignore storage read errors
  }

  const envHost = import.meta.env.VITE_HA_MAGICDNS_HOST?.trim() ?? '';
  const envToken = import.meta.env.VITE_HA_TOKEN?.trim() ?? '';
  if (envHost && envToken) {
    return {hostname: envHost, token: envToken};
  }

  return null;
}

function saveConfigToStorage(config: HaConnectionConfig | null): void {
  try {
    if (!config) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({hostname: config.hostname, token: config.token}),
      );
    }
  } catch {
    // Ignore storage write errors
  }
}

export interface HomeAssistantContextValue {
  status: HaConnectionStatus;
  error: string | null;
  wsUrl: string | null;
  haVersion: string | null;
  hostname: string;
  hasSavedToken: boolean;
  entities: Record<string, HaEntityState>;
  reconnectInfo: {attempt: number; delayMs: number} | null;
  lastSyncedAt: number | null;
  isSettingsOpen: boolean;
  openSettings: () => void;
  closeSettings: () => void;
  connect: (config: HaConnectionConfig, persist?: boolean) => void;
  disconnect: () => void;
  reconnectNow: () => void;
  clearCredentials: () => void;
  callService: (
    domain: string,
    service: string,
    serviceData?: Record<string, unknown>,
    target?: HaCallServiceTarget,
  ) => Promise<unknown>;
}

const HomeAssistantContext = createContext<HomeAssistantContextValue | null>(null);

interface HomeAssistantProviderProps {
  children: ReactNode;
  onNotify?: (payload: {title: string; description: string}) => void;
}

export function HomeAssistantProvider({children, onNotify}: HomeAssistantProviderProps) {
  const {user, isAuthenticated} = useAuth();
  const initialConfig = useMemo(() => loadInitialConfig(), []);

  const [status, setStatus] = useState<HaConnectionStatus>('DISCONNECTED');
  const [error, setError] = useState<string | null>(null);
  const [wsUrl, setWsUrl] = useState<string | null>(null);
  const [haVersion, setHaVersion] = useState<string | null>(null);
  const [hostname, setHostname] = useState<string>(() => initialConfig?.hostname ?? '');
  const [hasSavedToken, setHasSavedToken] = useState<boolean>(() => Boolean(initialConfig?.token));
  const [entities, setEntities] = useState<Record<string, HaEntityState>>({});
  const [reconnectInfo, setReconnectInfo] = useState<{attempt: number; delayMs: number} | null>(
    null,
  );
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const clientRef = useRef<HomeAssistantWsClient | null>(null);
  const userInitiatedConnectRef = useRef(false);
  const onNotifyRef = useRef(onNotify);
  onNotifyRef.current = onNotify;

  const userRef = useRef(user);
  userRef.current = user;

  const canManageSettings = Boolean(
    isAuthenticated && user?.role === 'admin' && user.features.canManageSettings,
  );

  // Initialize persistent WebSocket client instance once; enforce RBAC inside callbacks
  useEffect(() => {
    const client = new HomeAssistantWsClient({
      onStatusChange: (nextStatus, nextError) => {
        setStatus(nextStatus);
        setError(nextError);

        if (nextStatus === 'CONNECTED') {
          setReconnectInfo(null);
          if (userInitiatedConnectRef.current) {
            userInitiatedConnectRef.current = false;
            onNotifyRef.current?.({
              title: 'Home Assistant Connected',
              description: 'Live device states synced securely over Tailscale MagicDNS.',
            });
          }
        } else if (nextStatus === 'DISCONNECTED') {
          setReconnectInfo(null);
        }
      },
      onStatesSnapshot: (snapshot) => {
        const activeUser = userRef.current;
        if (!activeUser || activeUser.status !== 'active') {
          setEntities({});
          return;
        }
        const filtered: Record<string, HaEntityState> = {};
        for (const [entityId, stateObj] of Object.entries(snapshot)) {
          if (isEntityAllowed(entityId, activeUser)) {
            filtered[entityId] = stateObj;
          }
        }
        setEntities(filtered);
        setLastSyncedAt(Date.now());
      },
      onEntityStateChanged: (entityId, newState) => {
        const activeUser = userRef.current;
        if (!activeUser || activeUser.status !== 'active' || !isEntityAllowed(entityId, activeUser)) {
          return;
        }
        setEntities((prev) => {
          if (!newState) {
            if (!(entityId in prev)) return prev;
            const next = {...prev};
            delete next[entityId];
            return next;
          }
          return {
            ...prev,
            [entityId]: newState,
          };
        });
        setLastSyncedAt(Date.now());
      },
      onReconnectScheduled: (attempt, delayMs) => {
        setReconnectInfo({attempt, delayMs});
      },
      onHaVersion: (version) => {
        setHaVersion(version);
      },
      authorizeCallService: (domain, service, target) =>
        canCallHaService(userRef.current, domain, service, target),
    });

    clientRef.current = client;

    const handleOnline = () => {
      const activeUser = userRef.current;
      if (
        activeUser &&
        activeUser.status === 'active' &&
        client.canAutoReconnect() &&
        client.getStatus() !== 'CONNECTED'
      ) {
        client.reconnectNow();
      }
    };

    const handleVisibilityChange = () => {
      const activeUser = userRef.current;
      if (
        activeUser &&
        activeUser.status === 'active' &&
        document.visibilityState === 'visible' &&
        client.canAutoReconnect() &&
        client.getStatus() !== 'CONNECTED'
      ) {
        client.reconnectNow();
      }
    };

    window.addEventListener('online', handleOnline);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('online', handleOnline);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      client.destroy();
      clientRef.current = null;
    };
  }, []);

  // Auth lifecycle coupling: connect ONLY when logged in; cleanly disconnect/reset on logout
  useEffect(() => {
    const client = clientRef.current;
    if (!client) return;

    if (!isAuthenticated || !user) {
      userInitiatedConnectRef.current = false;
      client.disconnect();
      setEntities({});
      setLastSyncedAt(null);
      setReconnectInfo(null);
      setWsUrl(null);
      setHaVersion(null);
      setIsSettingsOpen(false);
      return;
    }

    // Re-filter existing entities & refresh states if permissions changed mid-session
    setEntities((prev) => {
      const next: Record<string, HaEntityState> = {};
      for (const [id, st] of Object.entries(prev)) {
        if (isEntityAllowed(id, user)) {
          next[id] = st;
        }
      }
      return next;
    });

    if (client.getStatus() === 'CONNECTED') {
      client.refreshStates();
      return;
    }

    const activeConfig = loadInitialConfig();
    if (activeConfig && client.getStatus() === 'DISCONNECTED') {
      try {
        const url = client.connect(activeConfig);
        setHostname(activeConfig.hostname);
        setWsUrl(url);
        setHasSavedToken(true);
      } catch (err) {
        setStatus('ERROR');
        setError(err instanceof Error ? err.message : 'Invalid Home Assistant configuration.');
      }
    }
  }, [isAuthenticated, user]);

  const connect = useCallback(
    (config: HaConnectionConfig, persist = true) => {
      if (!canManageSettings) {
        const reason = 'Permission Denied: Only Administrators can modify Home Assistant settings.';
        onNotifyRef.current?.({title: 'Permission Denied', description: reason});
        return;
      }

      const client = clientRef.current;
      if (!client) return;

      userInitiatedConnectRef.current = true;
      setError(null);
      setReconnectInfo(null);

      try {
        const url = client.connect(config);
        const cleanHost = config.hostname
          .trim()
          .replace(/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//, '')
          .split(/[/?#]/)[0];

        setHostname(cleanHost);
        setWsUrl(url);
        setHasSavedToken(true);

        if (persist) {
          saveConfigToStorage({hostname: cleanHost, token: config.token.trim()});
        }
      } catch (err) {
        userInitiatedConnectRef.current = false;
        setStatus('ERROR');
        setError(err instanceof Error ? err.message : 'Unable to connect to Home Assistant.');
      }
    },
    [canManageSettings],
  );

  const disconnect = useCallback(() => {
    if (!canManageSettings) {
      onNotifyRef.current?.({
        title: 'Permission Denied',
        description: 'Only Administrators can disconnect the Home Assistant bridge.',
      });
      return;
    }
    userInitiatedConnectRef.current = false;
    clientRef.current?.disconnect();
    setEntities({});
    setLastSyncedAt(null);
    setReconnectInfo(null);
  }, [canManageSettings]);

  const reconnectNow = useCallback(() => {
    if (!isAuthenticated) return;
    userInitiatedConnectRef.current = true;
    clientRef.current?.reconnectNow();
  }, [isAuthenticated]);

  const clearCredentials = useCallback(() => {
    if (!canManageSettings) {
      onNotifyRef.current?.({
        title: 'Permission Denied',
        description: 'Only Administrators can clear Home Assistant credentials.',
      });
      return;
    }
    userInitiatedConnectRef.current = false;
    clientRef.current?.disconnect();
    saveConfigToStorage(null);
    setHostname('');
    setWsUrl(null);
    setHaVersion(null);
    setHasSavedToken(false);
    setEntities({});
    setLastSyncedAt(null);
    setError(null);
    setReconnectInfo(null);
  }, [canManageSettings]);

  const callService = useCallback(
    (
      domain: string,
      service: string,
      serviceData?: Record<string, unknown>,
      target?: HaCallServiceTarget,
    ) => {
      const check = canCallHaService(userRef.current, domain, service, target);
      if (!check.allowed) {
        const message = check.reason || 'Permission Denied.';
        onNotifyRef.current?.({
          title: 'Permission Denied',
          description: message,
        });
        return Promise.reject(new Error(message));
      }

      const client = clientRef.current;
      if (!client) {
        return Promise.reject(new Error('Home Assistant client is not initialized.'));
      }
      return client.callService(domain, service, serviceData, target);
    },
    [],
  );

  const openSettings = useCallback(() => {
    if (!canManageSettings) {
      onNotifyRef.current?.({
        title: 'Permission Denied',
        description: 'WebSocket & Tailscale settings are restricted to Administrators.',
      });
      return;
    }
    setIsSettingsOpen(true);
  }, [canManageSettings]);

  const closeSettings = useCallback(() => setIsSettingsOpen(false), []);

  const value = useMemo<HomeAssistantContextValue>(
    () => ({
      status,
      error,
      wsUrl,
      haVersion,
      hostname,
      hasSavedToken,
      entities,
      reconnectInfo,
      lastSyncedAt,
      isSettingsOpen,
      openSettings,
      closeSettings,
      connect,
      disconnect,
      reconnectNow,
      clearCredentials,
      callService,
    }),
    [
      status,
      error,
      wsUrl,
      haVersion,
      hostname,
      hasSavedToken,
      entities,
      reconnectInfo,
      lastSyncedAt,
      isSettingsOpen,
      openSettings,
      closeSettings,
      connect,
      disconnect,
      reconnectNow,
      clearCredentials,
      callService,
    ],
  );

  return <HomeAssistantContext.Provider value={value}>{children}</HomeAssistantContext.Provider>;
}

export function useHomeAssistant(): HomeAssistantContextValue {
  const ctx = useContext(HomeAssistantContext);
  if (!ctx) {
    throw new Error('useHomeAssistant must be used within a HomeAssistantProvider.');
  }
  return ctx;
}
