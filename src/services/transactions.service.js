import { COLLECTIONS } from '../config/collections';
import {
  getAll,
  getById,
  createDoc,
  updateDocument,
  deleteDocument,
  queryDocs,
} from './firestore.service';

export const TRANSACTIONS_COLLECTION = COLLECTIONS.transactions;

export async function listTransactions(filters = [], sortBy = 'createdAt', limitTo = null) {
  return queryDocs(TRANSACTIONS_COLLECTION, filters, sortBy, limitTo);
}

export async function fetchTransactions() {
  return getAll(TRANSACTIONS_COLLECTION);
}

export async function fetchTransactionById(id) {
  return getById(TRANSACTIONS_COLLECTION, id);
}

export async function createTransaction(transactionData) {
  return createDoc(TRANSACTIONS_COLLECTION, {
    ...transactionData,
    amount: Number(transactionData.amount ?? 0),
    type: transactionData.type || 'income',
  });
}

export async function updateTransaction(id, transactionData) {
  return updateDocument(TRANSACTIONS_COLLECTION, id, {
    ...transactionData,
    amount: Number(transactionData.amount ?? 0),
  });
}

export async function deleteTransaction(id) {
  return deleteDocument(TRANSACTIONS_COLLECTION, id);
}

export default {
  listTransactions,
  fetchTransactions,
  fetchTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};
