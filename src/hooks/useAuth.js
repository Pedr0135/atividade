import { useState, useEffect, useCallback } from 'react';
import { onAuthChange } from '../services/auth.service';
import { normalizeRole, ROLES } from '../config/roles';

/**
 * useAuth — Observa o estado da sessão local no SQLite
 *
 * - loading: true enquanto o servidor verifica a sessão inicial
 * - user: objeto do usuário autenticado ou null
 * - role: papel enviado pela API local
 *
 * @returns {{ user, role, loading }}
 *
 * @example
 * const { user, loading } = useAuth();
 * if (loading) return <Spinner />;
 * if (!user)   return <Navigate to="/login" />;
 */
export function useAuth() {
  const [user,    setUser]    = useState(null);
  const [role,    setRole]    = useState(ROLES.vendedor);
  const [loading, setLoading] = useState(true); // true até a API responder

  const refreshAuth = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/auth/me', { credentials: 'include' });
      const payload = await response.ok ? await response.json() : { user: null };
      const localUser = payload.user || null;
      setUser(localUser);
      setRole(normalizeRole(localUser?.role || ROLES.vendedor));
    } catch {
      setUser(null);
      setRole(ROLES.vendedor);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthChange((localUser) => {
      if (!active) return;
      setUser(localUser);

      if (!localUser) {
        setRole(ROLES.vendedor);
        setLoading(false);
        return;
      }

      setLoading(true);
      setRole(normalizeRole(localUser.role || ROLES.vendedor));
      setLoading(false);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return { user, role, loading, refreshAuth };
}
