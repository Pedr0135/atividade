async function adminRequest(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || 'Não foi possível concluir a ação administrativa.');
  return payload;
}

export const listRegistrations = () => adminRequest('/api/admin/registrations');
export const banCompany = (cnpj) => adminRequest(`/api/admin/companies/${encodeURIComponent(cnpj)}/ban`, { method: 'POST', body: '{}' });
export const unbanCompany = (cnpj) => adminRequest(`/api/admin/companies/${encodeURIComponent(cnpj)}/unban`, { method: 'POST', body: '{}' });
export const deleteCompanyRegistrations = (cnpj) => adminRequest(`/api/admin/companies/${encodeURIComponent(cnpj)}/registrations`, { method: 'DELETE' });
export const deleteRegistration = (uid) => adminRequest(`/api/admin/registrations/${encodeURIComponent(uid)}`, { method: 'DELETE' });