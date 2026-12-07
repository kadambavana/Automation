import {AuthUser, UserFeatureFlags, UserRole} from '../types/auth';
import {HaCallServiceTarget} from '../types/homeAssistant';

export const DEFAULT_FEATURES_BY_ROLE: Record<UserRole, UserFeatureFlags> = {
  admin: {
    canViewAnalytics: true,
    canEditAutomations: true,
    canManageSettings: true,
    canManageUsers: true,
  },
  member: {
    canViewAnalytics: true,
    canEditAutomations: true,
    canManageSettings: false,
    canManageUsers: false,
  },
  viewer: {
    canViewAnalytics: true,
    canEditAutomations: false,
    canManageSettings: false,
    canManageUsers: false,
  },
};

export const DEFAULT_ENTITIES_BY_ROLE: Record<UserRole, string[]> = {
  admin: ['*'],
  member: ['light.*', 'switch.*', 'sensor.*'],
  viewer: ['sensor.*', 'light.*'],
};

/**
 * Enforces hard role ceilings so Member/Viewer roles can never escalate
 * into Admin-only WebSocket settings or user management.
 */
export function sanitizeFeaturesForRole(
  role: UserRole,
  features: Partial<UserFeatureFlags>,
): UserFeatureFlags {
  const defaults = DEFAULT_FEATURES_BY_ROLE[role];
  if (role === 'admin') {
    return {
      canViewAnalytics: features.canViewAnalytics ?? defaults.canViewAnalytics,
      canEditAutomations: features.canEditAutomations ?? defaults.canEditAutomations,
      canManageSettings: features.canManageSettings ?? defaults.canManageSettings,
      canManageUsers: true,
    };
  }
  if (role === 'member') {
    return {
      canViewAnalytics: features.canViewAnalytics ?? defaults.canViewAnalytics,
      canEditAutomations: features.canEditAutomations ?? defaults.canEditAutomations,
      canManageSettings: false,
      canManageUsers: false,
    };
  }
  // Viewer is strictly read-only
  return {
    canViewAnalytics: features.canViewAnalytics ?? defaults.canViewAnalytics,
    canEditAutomations: false,
    canManageSettings: false,
    canManageUsers: false,
  };
}

export function normalizeEntityPatterns(patterns: string[]): string[] {
  const cleaned = patterns
    .map((p) => p.trim().toLowerCase())
    .filter(Boolean);
  return Array.from(new Set(cleaned));
}

export function isEntityAllowed(entityId: string, user: AuthUser | null): boolean {
  if (!user || user.status !== 'active') {
    return false;
  }
  if (user.role === 'admin') {
    return true;
  }

  const normalizedId = entityId.trim().toLowerCase();
  if (!normalizedId) {
    return false;
  }

  for (const rawPattern of user.allowedEntities) {
    const pattern = rawPattern.trim().toLowerCase();
    if (!pattern) continue;
    if (pattern === '*') return true;
    if (pattern.endsWith('.*')) {
      const domainPrefix = pattern.slice(0, -1); // includes trailing '.'
      if (normalizedId.startsWith(domainPrefix)) {
        return true;
      }
    } else if (normalizedId === pattern) {
      return true;
    }
  }

  return false;
}

export interface ServicePermissionResult {
  allowed: boolean;
  reason?: string;
}

export function canCallHaService(
  user: AuthUser | null,
  domain: string,
  _service: string,
  target?: HaCallServiceTarget,
): ServicePermissionResult {
  if (!user || user.status !== 'active') {
    return {
      allowed: false,
      reason: 'Permission Denied: Sign in with an active account to send commands.',
    };
  }

  if (user.role === 'viewer') {
    return {
      allowed: false,
      reason: 'Permission Denied: Viewer accounts have read-only Home Assistant access.',
    };
  }

  if (user.role === 'admin') {
    return {allowed: true};
  }

  // Member checks
  const normalizedDomain = domain.trim().toLowerCase();
  if (normalizedDomain === 'scene' && !user.features.canEditAutomations) {
    return {
      allowed: false,
      reason: 'Permission Denied: Automation execution is disabled for your account.',
    };
  }

  const rawTargets = target?.entity_id;
  const targetEntities = Array.isArray(rawTargets)
    ? rawTargets
    : typeof rawTargets === 'string' && rawTargets.trim()
      ? [rawTargets]
      : [];

  if (targetEntities.length === 0) {
    return {
      allowed: false,
      reason: 'Permission Denied: Member commands must target an authorized entity_id.',
    };
  }

  for (const entityId of targetEntities) {
    if (!isEntityAllowed(entityId, user)) {
      return {
        allowed: false,
        reason: `Permission Denied: ${user.email} is not authorized to control ${entityId}.`,
      };
    }
  }

  return {allowed: true};
}
