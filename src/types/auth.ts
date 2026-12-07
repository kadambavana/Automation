export type UserRole = 'admin' | 'member' | 'viewer';

export type UserAccountStatus = 'active' | 'invited' | 'revoked';

export interface UserFeatureFlags {
  canViewAnalytics: boolean;
  canEditAutomations: boolean;
  canManageSettings: boolean;
  canManageUsers: boolean;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: UserAccountStatus;
  features: UserFeatureFlags;
  /**
   * Home Assistant entity allowlist patterns (e.g. '*', 'light.*', 'switch.living_room').
   */
  allowedEntities: string[];
  createdAt: string;
  updatedAt: string;
}

export interface StoredUserRecord extends AuthUser {
  passwordHash: string | null;
}

export interface AuthSession {
  sessionId: string;
  userId: string;
  email: string;
  createdAt: string;
  expiresAt: string;
}

export interface InviteUserInput {
  email: string;
  name: string;
  role: UserRole;
  features: UserFeatureFlags;
  allowedEntities: string[];
}

export interface UpdateUserInput {
  name?: string;
  role?: UserRole;
  status?: UserAccountStatus;
  features?: UserFeatureFlags;
  allowedEntities?: string[];
}
