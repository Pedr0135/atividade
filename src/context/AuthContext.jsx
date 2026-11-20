/* eslint-disable react/only-export-components */
import { createContext, useContext } from 'react';
import { useAuth } from '../hooks/useAuth';
import { loginUser, registerUser, logoutUser, resetPassword } from '../services/auth.service';
import { hasRoleAccess } from '../config/roles';

const AuthContext = createContext(null);

/**
 * AuthProvider — Provedor de estado de autenticação global
 * Envolve a aplicação em main.jsx (dentro de AppProvider)
 */
export function AuthProvider({ children }) {
  const { user, role, loading, refreshAuth } = useAuth();

  const hasAccess = (requiredRole) => hasRoleAccess(role, requiredRole);

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      role,
      refreshAuth,
      hasAccess,
      login: (email, password) => loginUser(email, password),
      register: (profile) => registerUser(profile),
      logout: () => logoutUser(),
      resetPassword: (email) => resetPassword(email),
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext deve ser usado dentro de AuthProvider');
  return ctx;
}
