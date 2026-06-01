import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { authTokenStorage } from '../../core/auth/authTokenStorage';
import { loginRequest } from './authApi';
import type { AuthSession, AuthenticatedUser, LoginCredentials } from './types';

type AuthContextValue = {
  user: AuthenticatedUser | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<AuthenticatedUser>;
  logout: () => void;
  setAuthenticatedUser: (user: AuthenticatedUser) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

type AuthProviderProps = {
  children: ReactNode;
};

function createInitialSession(): AuthSession | null {
  const token = authTokenStorage.getToken();

  if (!token) {
    return null;
  }

  return {
    token,
    user: {
      id: 0,
      name: 'Saved session',
      email: '',
      token,
      tokenType: 'Bearer',
    },
  };
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<AuthSession | null>(() => createInitialSession());

  const setAuthenticatedUser = useCallback((user: AuthenticatedUser) => {
    authTokenStorage.setToken(user.token);
    setSession({ user, token: user.token });
  }, []);

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      const user = await loginRequest(credentials);
      setAuthenticatedUser(user);
      return user;
    },
    [setAuthenticatedUser],
  );

  const logout = useCallback(() => {
    authTokenStorage.clearToken();
    setSession(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      token: session?.token ?? null,
      isAuthenticated: Boolean(session?.token),
      login,
      logout,
      setAuthenticatedUser,
    }),
    [login, logout, session, setAuthenticatedUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
