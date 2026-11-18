import { getFunctions, httpsCallable } from 'firebase/functions';
import app from './firebase';

const functions = getFunctions(app, 'us-central1');

async function callAdminFunction(name, payload = {}) {
  const callable = httpsCallable(functions, name);
  const result = await callable(payload);
  return result.data;
}

export const listRegistrations = () => callAdminFunction('listRegistrations');
export const banCompany = (cnpj) => callAdminFunction('banCompany', { cnpj });
export const unbanCompany = (cnpj) => callAdminFunction('unbanCompany', { cnpj });
export const deleteCompanyRegistrations = (cnpj) => callAdminFunction('deleteCompanyRegistrations', { cnpj });
export const deleteRegistration = (uid) => callAdminFunction('deleteRegistration', { uid });