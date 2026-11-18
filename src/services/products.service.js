import { COLLECTIONS } from '../config/collections';
import {
  getAll,
  getById,
  createDoc,
  updateDocument,
  deleteDocument,
  queryDocs,
} from './firestore.service';

export const PRODUCTS_COLLECTION = COLLECTIONS.products;

export async function listProducts(filters = [], sortBy = 'name', limitTo = null) {
  return queryDocs(PRODUCTS_COLLECTION, filters, sortBy, limitTo);
}

export async function fetchProducts() {
  return getAll(PRODUCTS_COLLECTION);
}

export async function fetchProductById(id) {
  return getById(PRODUCTS_COLLECTION, id);
}

export async function createProduct(productData) {
  return createDoc(PRODUCTS_COLLECTION, {
    ...productData,
    price: Number(productData.price ?? 0),
    stock: Number(productData.stock ?? 0),
    active: productData.active !== false,
  });
}

export async function updateProduct(id, productData) {
  return updateDocument(PRODUCTS_COLLECTION, id, {
    ...productData,
    price: Number(productData.price ?? 0),
    stock: Number(productData.stock ?? 0),
  });
}

export async function deleteProduct(id) {
  return deleteDocument(PRODUCTS_COLLECTION, id);
}

export default {
  listProducts,
  fetchProducts,
  fetchProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
