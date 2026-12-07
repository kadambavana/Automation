export type HaConnectionStatus =
  | 'DISCONNECTED'
  | 'CONNECTING'
  | 'AUTHENTICATING'
  | 'CONNECTED'
  | 'ERROR';

export interface HaEntityAttributes {
  friendly_name?: string;
  unit_of_measurement?: string;
  device_class?: string;
  brightness?: number;
  temperature?: number;
  current_temperature?: number;
  hvac_mode?: string;
  hvac_modes?: string[];
  fan_mode?: string;
  supported_features?: number;
  icon?: string;
  [key: string]: unknown;
}

export interface HaEntityContext {
  id: string;
  parent_id?: string | null;
  user_id?: string | null;
}

export interface HaEntityState {
  entity_id: string;
  state: string;
  attributes: HaEntityAttributes;
  last_changed: string;
  last_updated: string;
  context?: HaEntityContext;
}

export interface HaCallServiceTarget {
  entity_id?: string | string[];
  device_id?: string | string[];
  area_id?: string | string[];
}

export interface HaConnectionConfig {
  hostname: string;
  token: string;
}

export interface HaServerError {
  code?: string;
  message?: string;
}

export type HaInboundMessage =
  | {
      type: 'auth_required';
      ha_version?: string;
    }
  | {
      type: 'auth_ok';
      ha_version?: string;
    }
  | {
      type: 'auth_invalid';
      message?: string;
    }
  | {
      id: number;
      type: 'result';
      success: boolean;
      result?: unknown;
      error?: HaServerError;
    }
  | {
      id: number;
      type: 'event';
      event?: {
        event_type: string;
        data?: {
          entity_id?: string;
          new_state?: HaEntityState | null;
          old_state?: HaEntityState | null;
        };
      };
    };
