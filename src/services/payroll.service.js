import { COLLECTIONS } from '../config/collections';
import { canAccessPayroll } from '../config/roles';
import {
  getAll,
  getById,
  createDoc,
  updateDocument,
  deleteDocument,
  queryDocs,
} from './firestore.service';

export const PAYROLL_COLLECTION = COLLECTIONS.payroll;

export function calculateNetSalary(payrollEntry = {}) {
  const baseSalary = Number(payrollEntry.baseSalary ?? 0);
  const benefits = Number(payrollEntry.benefits ?? 0);
  const discounts = Number(payrollEntry.discounts ?? 0);

  return baseSalary + benefits - discounts;
}

export function ensurePayrollAccess(role) {
  return canAccessPayroll(role);
}

export async function listPayroll(filters = [], sortBy = 'month', limitTo = null) {
  return queryDocs(PAYROLL_COLLECTION, filters, sortBy, limitTo);
}

export async function fetchPayroll() {
  return getAll(PAYROLL_COLLECTION);
}

export async function fetchPayrollById(id) {
  return getById(PAYROLL_COLLECTION, id);
}

export async function createPayrollEntry(entryData) {
  const payload = {
    ...entryData,
    baseSalary: Number(entryData.baseSalary ?? 0),
    benefits: Number(entryData.benefits ?? 0),
    discounts: Number(entryData.discounts ?? 0),
    netSalary: calculateNetSalary(entryData),
  };

  return createDoc(PAYROLL_COLLECTION, payload);
}

export async function updatePayrollEntry(id, entryData) {
  const payload = {
    ...entryData,
    baseSalary: Number(entryData.baseSalary ?? 0),
    benefits: Number(entryData.benefits ?? 0),
    discounts: Number(entryData.discounts ?? 0),
    netSalary: calculateNetSalary(entryData),
  };

  return updateDocument(PAYROLL_COLLECTION, id, payload);
}

export async function deletePayrollEntry(id) {
  return deleteDocument(PAYROLL_COLLECTION, id);
}

export default {
  calculateNetSalary,
  ensurePayrollAccess,
  listPayroll,
  fetchPayroll,
  fetchPayrollById,
  createPayrollEntry,
  updatePayrollEntry,
  deletePayrollEntry,
};
