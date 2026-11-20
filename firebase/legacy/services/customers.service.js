import { COLLECTIONS } from '../config/collections';
import {
  getAll,
  getById,
  createDoc,
  updateDocument,
  deleteDocument,
  queryDocs,
} from './firestore.service';

export const CUSTOMERS_COLLECTION = COLLECTIONS.customers;

export async function listCustomers(filters = [], sortBy = 'name', limitTo = null) {
  return queryDocs(CUSTOMERS_COLLECTION, filters, sortBy, limitTo);
}

export async function fetchCustomers() {
  return getAll(CUSTOMERS_COLLECTION);
}

export async function fetchCustomerById(id) {
  return getById(CUSTOMERS_COLLECTION, id);
}

export async function createCustomer(customerData) {
  return createDoc(CUSTOMERS_COLLECTION, {
    ...customerData,
    status: customerData.status || 'ativo',
    createdAt: new Date().toISOString(),
  });
}

export async function updateCustomer(id, customerData) {
  return updateDocument(CUSTOMERS_COLLECTION, id, {
    ...customerData,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteCustomer(id) {
  return deleteDocument(CUSTOMERS_COLLECTION, id);
}

export default {
  listCustomers,
  fetchCustomers,
  fetchCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
};
