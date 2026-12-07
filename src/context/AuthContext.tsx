import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  AuthUser,
  InviteUserInput,
  UpdateUserInput,
} from '../types/auth';
import {authStore} from '../services/authStore';

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isReady: boolean;
  hasAnyUsers: boolean;
  users: AuthUser[];
  login: (email: string, password: string) => Promise<AuthUser>;
  registerFirstAdmin: (email: string, name: string, password: string) => Promise<AuthUser>;
  activateInvitedUser: (email: string, name: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshUsers: () => Promise<void>;
  inviteUser: (input: InviteUserInput) => Promise<AuthUser>;
  updateUser: (userId: string, patch: UpdateUserInput) => Promise<AuthUser>;
  deleteUser: (userId: string) => Promise<void>;
  exportBackupJson: () => Promise<string>;
  importBackupJson: (rawJson: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: ReactNode;
  onNotify?: (payload: {title: string; description: string}) => void;
}

export function AuthProvider({children, onNotify}: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [hasAnyUsers, setHasAnyUsers] = useState(false);
  const [users, setUsers] = useState<AuthUser[]>([]);

  const syncAuthState = useCallback(async () => {
    const anyUsers = await authStore.hasAnyUsers();
    const restored = await authStore.restoreSession();
    setHasAnyUsers(anyUsers);
    setUser(restored);
    if (restored?.role === 'admin') {
      const list = await authStore.listUsers();
      setUsers(list);
    } else {
      setUsers([]);
    }
    setIsReady(true);
  }, []);

  useEffect(() => {
    void syncAuthState();

    const onStorage = () => {
      void syncAuthState();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [syncAuthState]);

  const refreshUsers = useCallback(async () => {
    const anyUsers = await authStore.hasAnyUsers();
    setHasAnyUsers(anyUsers);
    if (user?.role === 'admin') {
      const list = await authStore.listUsers();
      setUsers(list);
    } else {
      setUsers([]);
    }
  }, [user?.role]);

  const login = useCallback(
    async (email: string, password: string) => {
      const loggedIn = await authStore.authenticate(email, password);
      await authStore.createSession(loggedIn);
      setHasAnyUsers(true);
      setUser(loggedIn);
      if (loggedIn.role === 'admin') {
        const list = await authStore.listUsers();
        setUsers(list);
      } else {
        setUsers([]);
      }
      onNotify?.({
        title: `Signed in as ${loggedIn.name}`,
        description: `${loggedIn.email} · ${loggedIn.role.toUpperCase()} access active.`,
      });
      return loggedIn;
    },
    [onNotify],
  );

  const registerFirstAdmin = useCallback(
    async (email: string, name: string, password: string) => {
      const admin = await authStore.registerFirstAdmin(email, name, password);
      await authStore.createSession(admin);
      setHasAnyUsers(true);
      setUser(admin);
      setUsers([admin]);
      onNotify?.({
        title: 'Super Admin Setup Complete',
        description: `${admin.email} registered as primary Super Admin.`,
      });
      return admin;
    },
    [onNotify],
  );

  const activateInvitedUser = useCallback(
    async (email: string, name: string, password: string) => {
      const activated = await authStore.activateInvitedUser(email, name, password);
      await authStore.createSession(activated);
      setHasAnyUsers(true);
      setUser(activated);
      if (activated.role === 'admin') {
        const list = await authStore.listUsers();
        setUsers(list);
      } else {
        setUsers([]);
      }
      onNotify?.({
        title: 'Account Activated',
        description: `Welcome, ${activated.name}. Signed in with ${activated.role.toUpperCase()} permissions.`,
      });
      return activated;
    },
    [onNotify],
  );

  const logout = useCallback(async () => {
    await authStore.clearSession();
    setUser(null);
    setUsers([]);
    onNotify?.({
      title: 'Signed Out',
      description: 'Session cleared and Home Assistant link disconnected.',
    });
  }, [onNotify]);

  const assertAdmin = useCallback(() => {
    if (!user || user.role !== 'admin' || !user.features.canManageUsers) {
      throw new Error('Permission Denied: Super Admin privileges are required.');
    }
  }, [user]);

  const inviteUser = useCallback(
    async (input: InviteUserInput) => {
      assertAdmin();
      const created = await authStore.inviteUser(input);
      const list = await authStore.listUsers();
      setUsers(list);
      setHasAnyUsers(true);
      onNotify?.({
        title: 'User Invited',
        description: `${created.email} pre-registered as ${created.role.toUpperCase()}.`,
      });
      return created;
    },
    [assertAdmin, onNotify],
  );

  const updateUser = useCallback(
    async (userId: string, patch: UpdateUserInput) => {
      assertAdmin();
      const updated = await authStore.updateUser(userId, patch);
      const list = await authStore.listUsers();
      setUsers(list);
      if (user && updated.id === user.id) {
        setUser(updated);
      }
      return updated;
    },
    [assertAdmin, user],
  );

  const deleteUser = useCallback(
    async (userId: string) => {
      assertAdmin();
      await authStore.deleteUser(userId);
      const list = await authStore.listUsers();
      setUsers(list);
    },
    [assertAdmin],
  );

  const exportBackupJson = useCallback(async () => {
    assertAdmin();
    return authStore.exportBackupJson();
  }, [assertAdmin]);

  const importBackupJson = useCallback(
    async (rawJson: string) => {
      const anyUsers = await authStore.hasAnyUsers();
      if (anyUsers && (!user || user.role !== 'admin')) {
        throw new Error('Only an Admin can restore a user backup when accounts already exist.');
      }
      const restoredList = await authStore.importBackupJson(rawJson);
      setHasAnyUsers(restoredList.length > 0);
      if (user?.role === 'admin') {
        setUsers(restoredList);
      }
      onNotify?.({
        title: 'User Store Restored',
        description: `Imported ${restoredList.length} user profiles from JSON backup.`,
      });
    },
    [user, onNotify],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user && user.status === 'active'),
      isReady,
      hasAnyUsers,
      users,
      login,
      registerFirstAdmin,
      activateInvitedUser,
      logout,
      refreshUsers,
      inviteUser,
      updateUser,
      deleteUser,
      exportBackupJson,
      importBackupJson,
    }),
    [
      user,
      isReady,
      hasAnyUsers,
      users,
      login,
      registerFirstAdmin,
      activateInvitedUser,
      logout,
      refreshUsers,
      inviteUser,
      updateUser,
      deleteUser,
      exportBackupJson,
      importBackupJson,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return ctx;
}
