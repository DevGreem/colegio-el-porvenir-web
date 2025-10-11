'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import PHPApi from '@/utils/PHPApi';

type UserRole = 'SuperAdmin' | 'Admin' | 'Teacher' | 'Student' | 'Tutor' | 'Parent' | string;

interface AuthUser {
  id: string;
  email: string;
  name?: string;
  role?: UserRole;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>; 
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const AUTH_STORAGE_KEY = 'cep-auth-user';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY);
      if (stored) {
        const parsed: AuthUser = JSON.parse(stored);
        if (parsed?.email) {
          setUser(parsed);
        }
      }
    } catch (error) {
      console.warn('No fue posible restaurar la sesión almacenada.', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const response = await PHPApi.get('login', {
        email: email,
        password: password,
      });

      if (!response || response?.success === false) {
        const message = response?.message ?? 'Credenciales inválidas. Intenta nuevamente.';
        return { success: false, message };
      }

      const apiUser = response.user ?? {};

      const authUser: AuthUser = {
        id: String(response.user?.id ?? response.user?.user_id ?? email),
        email: response.user?.email ?? email,
        name: response.user?.name ?? response.user?.student?.first_name,
        role: apiUser.user_type ?? apiUser.role ?? undefined,
      };

      setUser(authUser);
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
      return { success: true };
    } catch (error) {
      console.error('Error al iniciar sesión:', error);
      const message =
        error instanceof Error ? error.message : 'No fue posible iniciar sesión. Intenta nuevamente.';
      return { success: false, message };
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      loading,
      login,
      logout,
    }),
    [user, loading, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
}
