import { useState, useEffect } from 'react';
import { logoutUser, onAuthChange } from '../services/auth.service';
import { normalizeRole, ROLES } from '../config/roles';

/**
 * useAuth — Observa o estado de autenticação Firebase em tempo real
 *
 * - loading: true enquanto Firebase verifica a sessão inicial
 * - user: objeto do usuário autenticado ou null
 * - role: papel carregado de custom claims confiáveis do Firebase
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
  const [loading, setLoading] = useState(true); // true até Firebase responder

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthChange((firebaseUser) => {
      if (!active) return;
      setUser(firebaseUser);

      if (!firebaseUser) {
        setRole(ROLES.vendedor);
        setLoading(false);
        return;
      }

      setLoading(true);
      firebaseUser.reload()
        .then(() => firebaseUser.getIdTokenResult(true))
        .then(({ claims }) => {
          if (!active) return;
          setRole(claims.admin === true
            ? ROLES.admin
            : normalizeRole(claims.role || ROLES.vendedor));
        })
        .catch((error) => {
          if (error.code === 'auth/user-disabled') {
            logoutUser();
            return;
          }
          if (active) setRole(ROLES.vendedor);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return { user, role, loading };
}
