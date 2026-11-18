import {
  doc,
  writeBatch,
  serverTimestamp,
  increment,
} from 'firebase/firestore';
import { COLLECTIONS } from '../config/collections';
import { db } from './firebase';
import {
  getAll,
  getById,
  createDoc,
  updateDocument,
  deleteDocument,
  queryDocs,
} from './firestore.service';

export const ORDERS_COLLECTION = COLLECTIONS.orders;

export async function listOrders(filters = [], sortBy = 'createdAt', limitTo = null) {
  return queryDocs(ORDERS_COLLECTION, filters, sortBy, limitTo);
}

export async function fetchOrders() {
  return getAll(ORDERS_COLLECTION);
}

export async function fetchOrderById(id) {
  return getById(ORDERS_COLLECTION, id);
}

export async function createOrder(orderData) {
  return createDoc(ORDERS_COLLECTION, {
    ...orderData,
    status: orderData.status || 'novo',
    items: orderData.items || [],
    total: Number(orderData.total || 0),
  });
}

export async function createOrderWithInventoryUpdate(orderData) {
  const batch = writeBatch(db);
  const orderRef = doc(db, ORDERS_COLLECTION);
  const items = Array.isArray(orderData.items) ? orderData.items : [];

  items.forEach((item) => {
    const productRef = doc(db, COLLECTIONS.products, item.productId);
    batch.update(productRef, {
      stock: increment(-Number(item.quantity || 0)),
      updatedAt: serverTimestamp(),
    });
  });

  batch.set(orderRef, {
    ...orderData,
    status: orderData.status || 'novo',
    items,
    total: Number(orderData.total || 0),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  await batch.commit();

  return { id: orderRef.id, ...orderData, status: orderData.status || 'novo', items };
}

export async function updateOrderStatus(id, status) {
  return updateDocument(ORDERS_COLLECTION, id, {
    status,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteOrder(id) {
  return deleteDocument(ORDERS_COLLECTION, id);
}

export default {
  listOrders,
  fetchOrders,
  fetchOrderById,
  createOrder,
  createOrderWithInventoryUpdate,
  updateOrderStatus,
  deleteOrder,
};
