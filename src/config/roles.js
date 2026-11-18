export const ROLES = {
  admin: 'admin',
  financeiro: 'financeiro',
  vendedor: 'vendedor',
};

export function normalizeRole(role) {
  return String(role || '').trim().toLowerCase();
}

export function canAccessPayroll(role) {
  const normalizedRole = normalizeRole(role);
  return [ROLES.admin, ROLES.financeiro].includes(normalizedRole);
}

export function canManageFinance(role) {
  const normalizedRole = normalizeRole(role);
  return [ROLES.admin, ROLES.financeiro].includes(normalizedRole);
}

export function canManageSales(role) {
  const normalizedRole = normalizeRole(role);
  return [ROLES.admin, ROLES.vendedor].includes(normalizedRole);
}

export function hasRoleAccess(currentRole, requiredRole) {
  const normalizedCurrentRole = normalizeRole(currentRole);
  const normalizedRequiredRole = normalizeRole(requiredRole);

  if (!normalizedRequiredRole) return true;

  if (normalizedRequiredRole === ROLES.admin) {
    return normalizedCurrentRole === ROLES.admin;
  }

  if (normalizedRequiredRole === ROLES.financeiro) {
    return [ROLES.admin, ROLES.financeiro].includes(normalizedCurrentRole);
  }

  if (normalizedRequiredRole === ROLES.vendedor) {
    return [ROLES.admin, ROLES.financeiro, ROLES.vendedor].includes(normalizedCurrentRole);
  }

  return normalizedCurrentRole === normalizedRequiredRole;
}

export default ROLES;
