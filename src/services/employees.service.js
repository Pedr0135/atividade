import { COLLECTIONS } from '../config/collections';
import {
  getAll,
  getById,
  createDoc,
  updateDocument,
  deleteDocument,
  queryDocs,
} from './firestore.service';

export const EMPLOYEES_COLLECTION = COLLECTIONS.employees;

export async function listEmployees(filters = [], sortBy = 'name', limitTo = null) {
  return queryDocs(EMPLOYEES_COLLECTION, filters, sortBy, limitTo);
}

export async function fetchEmployees() {
  return getAll(EMPLOYEES_COLLECTION);
}

export async function fetchEmployeeById(id) {
  return getById(EMPLOYEES_COLLECTION, id);
}

export async function createEmployee(employeeData) {
  return createDoc(EMPLOYEES_COLLECTION, {
    ...employeeData,
    role: employeeData.role || 'vendedor',
    salary: Number(employeeData.salary ?? 0),
    active: employeeData.active !== false,
  });
}

export async function updateEmployee(id, employeeData) {
  return updateDocument(EMPLOYEES_COLLECTION, id, {
    ...employeeData,
    salary: Number(employeeData.salary ?? 0),
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteEmployee(id) {
  return deleteDocument(EMPLOYEES_COLLECTION, id);
}

export default {
  listEmployees,
  fetchEmployees,
  fetchEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
};
