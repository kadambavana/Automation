import {
  HaCallServiceTarget,
  HaConnectionConfig,
  HaConnectionStatus,
  HaEntityState,
  HaInboundMessage,
} from '../types/homeAssistant';

const COMMAND_TIMEOUT_MS = 15000;
const BASE_BACKOFF_MS = 1000;
const MAX_BACKOFF_MS = 30000;

export interface NormalizedMagicDnsEndpoint {
  normalizedHost: string;
  wsUrl: string;
}

/**
 * Normalizes a Tailscale MagicDNS hostname (with optional custom port) and builds
 * a strict wss:// Home Assistant WebSocket URL to comply with HTTPS mixed-content rules.
 */
export function buildMagicDnsWsUrl(rawInput: string): NormalizedMagicDnsEndpoint {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error('Enter your Tailscale MagicDNS hostname (e.g., homeassistant.tailnet.ts.net).');
  }

  // Strip any accidental scheme (http://, https://, ws://, wss://) and trailing paths
  const withoutScheme = trimmed.replace(/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//, '');
  const hostPortPart = withoutScheme.split(/[/?#]/)[0]?.trim() ?? '';

  if (!hostPortPart) {
    throw new Error('Invalid Tailscale MagicDNS hostname.');
  }

  let hostname = hostPortPart;
  let portSegment = '';

  const lastColonIndex = hostPortPart.lastIndexOf(':');
  if (lastColonIndex !== -1) {
    hostname = hostPortPart.slice(0, lastColonIndex);
    const rawPort = hostPortPart.slice(lastColonIndex + 1);
    if (!/^\d{1,5}$/.test(rawPort)) {
      throw new Error('Custom port must be a valid number between 1 and 65535.');
    }
    const parsedPort = Number(rawPort);
    if (parsedPort < 1 || parsedPort > 65535) {
      throw new Error('Custom port must be between 1 and 65535.');
    }
    portSegment = `:${parsedPort}`;
  }

  // Validate MagicDNS / domain hostname characters
  const hostRegex = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
  if (!hostRegex.test(hostname)) {
    throw new Error(
      'Hostname may only contain letters, numbers, hyphens, dots, and an optional :port.',
    );
  }

  const normalizedHost = `${hostname}${portSegment}`;
  return {
    normalizedHost,
    wsUrl: `wss://${normalizedHost}/api/websocket`,
  };
}

interface PendingCommand {
  resolve: (result: unknown) => void;
  reject: (error: Error) => void;
  timeoutId: number;
}

export interface HomeAssistantWsCallbacks {
  onStatusChange: (status: HaConnectionStatus, error: string | null) => void;
  onStatesSnapshot: (entities: Record<string, HaEntityState>) => void;
  onEntityStateChanged: (entityId: string, newState: HaEntityState | null) => void;
  onReconnectScheduled?: (attempt: number, delayMs: number) => void;
  onHaVersion?: (version: string) => void;
  authorizeCallService?: (
    domain: string,
    service: string,
    target?: HaCallServiceTarget,
  ) => {allowed: boolean; reason?: string};
}

/**
 * Persistent browser WebSocket client for Home Assistant via Tailscale MagicDNS.
 * Implements HA WS auth handshake, auto-incrementing integer IDs, state_changed
 * subscription, promise-based callService, and exponential backoff reconnection.
 */
export class HomeAssistantWsClient {
  private callbacks: HomeAssistantWsCallbacks;
  private socket: WebSocket | null = null;
  private status: HaConnectionStatus = 'DISCONNECTED';
  private config: HaConnectionConfig | null = null;
  private wsUrl: string | null = null;

  private commandId = 0;
  private pendingCommands = new Map<number, PendingCommand>();
  private stateSnapshotRequestId: number | null = null;

  private shouldAutoReconnect = false;
  private reconnectAttempt = 0;
  private reconnectTimerId: number | null = null;
  private isDestroyed = false;

  constructor(callbacks: HomeAssistantWsCallbacks) {
    this.callbacks = callbacks;
  }

  public getStatus(): HaConnectionStatus {
    return this.status;
  }

  public getWsUrl(): string | null {
    return this.wsUrl;
  }

  public canAutoReconnect(): boolean {
    return this.shouldAutoReconnect && !this.isDestroyed && Boolean(this.config);
  }

  public connect(config: HaConnectionConfig): string {
    if (this.isDestroyed) {
      throw new Error('Home Assistant client has been destroyed.');
    }

    const token = config.token.trim();
    if (!token) {
      const msg = 'Enter a Home Assistant Long-Lived Access Token.';
      this.setStatus('ERROR', msg);
      throw new Error(msg);
    }

    const {normalizedHost, wsUrl} = buildMagicDnsWsUrl(config.hostname);

    this.clearReconnectTimer();
    this.teardownSocket(true);

    this.config = {hostname: normalizedHost, token};
    this.wsUrl = wsUrl;
    this.shouldAutoReconnect = true;
    this.reconnectAttempt = 0;

    this.openSocket();
    return wsUrl;
  }

  public disconnect(): void {
    this.shouldAutoReconnect = false;
    this.reconnectAttempt = 0;
    this.clearReconnectTimer();
    this.teardownSocket(true);
    this.setStatus('DISCONNECTED', null);
  }

  public reconnectNow(): void {
    if (!this.config || !this.wsUrl || this.isDestroyed) {
      return;
    }
    this.clearReconnectTimer();
    this.teardownSocket(true);
    this.shouldAutoReconnect = true;
    this.reconnectAttempt = 0;
    this.openSocket();
  }

  public destroy(): void {
    this.isDestroyed = true;
    this.disconnect();
  }

  /**
   * Requests a fresh get_states snapshot over the active authenticated socket.
   */
  public refreshStates(): void {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN || this.status !== 'CONNECTED') {
      return;
    }
    const id = this.nextCommandId();
    this.stateSnapshotRequestId = id;
    this.sendRawWithId(id, {type: 'get_states'}).catch(() => {
      this.stateSnapshotRequestId = null;
    });
  }

  /**
   * Sends a Home Assistant call_service command with an auto-incrementing integer id
   * and resolves or rejects based on the matching result message id.
   */
  public callService(
    domain: string,
    service: string,
    serviceData?: Record<string, unknown>,
    target?: HaCallServiceTarget,
  ): Promise<unknown> {
    if (this.callbacks.authorizeCallService) {
      const authCheck = this.callbacks.authorizeCallService(domain, service, target);
      if (!authCheck.allowed) {
        return Promise.reject(new Error(authCheck.reason || 'Permission Denied.'));
      }
    }

    const payload: Record<string, unknown> = {
      type: 'call_service',
      domain,
      service,
    };

    if (serviceData && Object.keys(serviceData).length > 0) {
      payload.service_data = serviceData;
    }

    if (target && Object.keys(target).length > 0) {
      payload.target = target;
    }

    return this.sendCommand(payload);
  }

  private openSocket(): void {
    if (!this.wsUrl || !this.config || this.isDestroyed) {
      return;
    }

    this.setStatus('CONNECTING', null);

    let ws: WebSocket;
    try {
      ws = new WebSocket(this.wsUrl);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to initialize secure WebSocket connection.';
      this.setStatus('ERROR', message);
      this.scheduleReconnect();
      return;
    }

    this.socket = ws;

    ws.onopen = () => {
      // Wait for Home Assistant's {"type": "auth_required"} message
      if (this.socket !== ws) return;
      this.setStatus('AUTHENTICATING', null);
    };

    ws.onmessage = (event: MessageEvent) => {
      if (this.socket !== ws || typeof event.data !== 'string') return;
      let msg: HaInboundMessage;
      try {
        msg = JSON.parse(event.data) as HaInboundMessage;
      } catch {
        return;
      }
      this.handleInboundMessage(ws, msg);
    };

    ws.onerror = () => {
      // Browser WebSocket onerror carries no detailed reason for security;
      // onclose handles reconnect scheduling and error reporting.
    };

    ws.onclose = (event: CloseEvent) => {
      if (this.socket !== ws) return;
      this.socket = null;
      this.rejectAllPending(new Error('WebSocket connection closed.'));

      // Never auto-reconnect after auth_invalid or intentional disconnect
      if (!this.shouldAutoReconnect || this.isDestroyed) {
        return;
      }

      const reason =
        event.reason?.trim() ||
        'Unable to reach Home Assistant over Tailscale MagicDNS. Check Tailscale status or Serve/CORS config.';
      this.setStatus('ERROR', reason);
      this.scheduleReconnect();
    };
  }

  private handleInboundMessage(ws: WebSocket, msg: HaInboundMessage): void {
    switch (msg.type) {
      case 'auth_required': {
        if (!this.config) return;
        this.setStatus('AUTHENTICATING', null);
        if (msg.ha_version) {
          this.callbacks.onHaVersion?.(msg.ha_version);
        }
        ws.send(
          JSON.stringify({
            type: 'auth',
            access_token: this.config.token,
          }),
        );
        break;
      }

      case 'auth_ok': {
        this.reconnectAttempt = 0;
        this.commandId = 0;
        if (msg.ha_version) {
          this.callbacks.onHaVersion?.(msg.ha_version);
        }
        this.setStatus('CONNECTED', null);
        this.bootstrapSessionSubscriptions();
        break;
      }

      case 'auth_invalid': {
        // Explicit requirement: surface a clear error and STOP auto-reconnecting
        this.shouldAutoReconnect = false;
        this.clearReconnectTimer();
        const authError =
          msg.message?.trim() ||
          'Authentication failed: invalid Long-Lived Access Token.';
        this.setStatus('ERROR', authError);
        this.teardownSocket(false);
        break;
      }

      case 'result': {
        const pending = this.pendingCommands.get(msg.id);
        if (pending) {
          this.pendingCommands.delete(msg.id);
          window.clearTimeout(pending.timeoutId);
          if (msg.success) {
            pending.resolve(msg.result);
          } else {
            pending.reject(
              new Error(msg.error?.message || 'Home Assistant returned an error.'),
            );
          }
        }

        if (msg.id === this.stateSnapshotRequestId) {
          this.stateSnapshotRequestId = null;
          if (msg.success && Array.isArray(msg.result)) {
            const snapshot: Record<string, HaEntityState> = {};
            for (const item of msg.result) {
              if (item && typeof item === 'object' && 'entity_id' in item) {
                const entity = item as HaEntityState;
                snapshot[entity.entity_id] = entity;
              }
            }
            this.callbacks.onStatesSnapshot(snapshot);
          }
        }
        break;
      }

      case 'event': {
        if (msg.event?.event_type === 'state_changed' && msg.event.data?.entity_id) {
          this.callbacks.onEntityStateChanged(
            msg.event.data.entity_id,
            msg.event.data.new_state ?? null,
          );
        }
        break;
      }
    }
  }

  private bootstrapSessionSubscriptions(): void {
    // 1. Exact required command: {"id": 1, "type": "subscribe_events", "event_type": "state_changed"}
    this.sendCommand({
      type: 'subscribe_events',
      event_type: 'state_changed',
    }).catch(() => {
      // Handled via connection state if socket drops
    });

    // 2. Fetch initial states snapshot with id: 2 so existing components populate immediately
    const id = this.nextCommandId();
    this.stateSnapshotRequestId = id;
    this.sendRawWithId(id, {type: 'get_states'}).catch(() => {
      this.stateSnapshotRequestId = null;
    });
  }

  private nextCommandId(): number {
    this.commandId += 1;
    return this.commandId;
  }

  private sendCommand(command: Record<string, unknown>): Promise<unknown> {
    const id = this.nextCommandId();
    return this.sendRawWithId(id, command);
  }

  private sendRawWithId(id: number, command: Record<string, unknown>): Promise<unknown> {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN || this.status !== 'CONNECTED') {
      return Promise.reject(new Error('Home Assistant is not connected.'));
    }

    return new Promise((resolve, reject) => {
      const timeoutId = window.setTimeout(() => {
        this.pendingCommands.delete(id);
        reject(new Error('Home Assistant request timed out.'));
      }, COMMAND_TIMEOUT_MS);

      this.pendingCommands.set(id, {resolve, reject, timeoutId});

      try {
        this.socket!.send(JSON.stringify({id, ...command}));
      } catch (err) {
        window.clearTimeout(timeoutId);
        this.pendingCommands.delete(id);
        reject(err instanceof Error ? err : new Error('Failed to send command.'));
      }
    });
  }

  private scheduleReconnect(): void {
    if (!this.shouldAutoReconnect || this.isDestroyed || !this.config) {
      return;
    }

    this.clearReconnectTimer();

    const expDelay = Math.min(
      BASE_BACKOFF_MS * Math.pow(2, this.reconnectAttempt),
      MAX_BACKOFF_MS,
    );
    const jitter = Math.floor(Math.random() * 350);
    const delayMs = expDelay + jitter;
    this.reconnectAttempt += 1;

    this.callbacks.onReconnectScheduled?.(this.reconnectAttempt, delayMs);

    this.reconnectTimerId = window.setTimeout(() => {
      this.reconnectTimerId = null;
      if (this.shouldAutoReconnect && !this.isDestroyed) {
        this.openSocket();
      }
    }, delayMs);
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimerId !== null) {
      window.clearTimeout(this.reconnectTimerId);
      this.reconnectTimerId = null;
    }
  }

  private teardownSocket(suppressCloseHandler: boolean): void {
    this.rejectAllPending(new Error('Home Assistant connection reset.'));
    this.stateSnapshotRequestId = null;

    if (this.socket) {
      const activeSocket = this.socket;
      if (suppressCloseHandler) {
        this.socket = null;
        activeSocket.onopen = null;
        activeSocket.onmessage = null;
        activeSocket.onerror = null;
        activeSocket.onclose = null;
      } else {
        this.socket = null;
      }

      if (
        activeSocket.readyState === WebSocket.OPEN ||
        activeSocket.readyState === WebSocket.CONNECTING
      ) {
        activeSocket.close(1000, 'Client disconnect');
      }
    }
  }

  private rejectAllPending(error: Error): void {
    for (const [id, pending] of this.pendingCommands.entries()) {
      window.clearTimeout(pending.timeoutId);
      pending.reject(error);
      this.pendingCommands.delete(id);
    }
  }

  private setStatus(status: HaConnectionStatus, error: string | null): void {
    this.status = status;
    this.callbacks.onStatusChange(status, error);
  }
}
