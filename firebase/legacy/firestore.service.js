// ─── Firestore Service ────────────────────────────────────────────────────────
// Camada de serviço genérica — opera sobre qualquer coleção
// A UI nunca importa Firestore diretamente, apenas este módulo
// Suporta CRUD completo + listener onSnapshot para tempo real

import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';

// ─── Helpers ──────────────────────────────────────────────────────────────────

// Serializa documento Firestore → objeto JS com id
function serializeDoc(docSnap) {
  return { id: docSnap.id, ...docSnap.data() };
}

// Normaliza erro Firestore
function normalizeError(err) {
  console.error('[Firestore]', err.code, err.message);
  return { code: err.code || 'unknown', message: err.message };
}

// ─── Leitura ──────────────────────────────────────────────────────────────────

/**
 * Busca todos os documentos de uma coleção
 * @param {string} collectionName
 * @returns {Promise<{data: Array}|{error}>}
 */
export async function getAll(collectionName) {
  try {
    const snap = await getDocs(collection(db, collectionName));
    return { data: snap.docs.map(serializeDoc) };
  } catch (err) {
    return { error: normalizeError(err) };
  }
}

/**
 * Busca um documento por ID
 * @param {string} collectionName
 * @param {string} id
 * @returns {Promise<{data}|{error}>}
 */
export async function getById(collectionName, id) {
  try {
    const snap = await getDoc(doc(db, collectionName, id));
    if (!snap.exists()) return { error: { code: 'not-found', message: 'Documento não encontrado' } };
    return { data: serializeDoc(snap) };
  } catch (err) {
    return { error: normalizeError(err) };
  }
}

/**
 * Busca documentos com filtros dinâmicos
 * @param {string} collectionName
 * @param {Array}  filters  - [{ field, op, value }]
 * @param {string} sortBy   - campo para ordenação
 * @param {number} limitTo  - máximo de resultados
 * @returns {Promise<{data: Array}|{error}>}
 */
export async function queryDocs(collectionName, filters = [], sortBy = null, limitTo = null) {
  try {
    let q = collection(db, collectionName);
    const constraints = [
      ...filters.map(({ field, op, value }) => where(field, op, value)),
      ...(sortBy  ? [orderBy(sortBy)] : []),
      ...(limitTo ? [limit(limitTo)]  : []),
    ];
    q = query(q, ...constraints);
    const snap = await getDocs(q);
    return { data: snap.docs.map(serializeDoc) };
  } catch (err) {
    return { error: normalizeError(err) };
  }
}

// ─── Escrita ──────────────────────────────────────────────────────────────────

/**
 * Cria novo documento (ID gerado automaticamente)
 * @param {string} collectionName
 * @param {object} data
 * @returns {Promise<{id: string}|{error}>}
 */
export async function createDoc(collectionName, data) {
  try {
    const ref = await addDoc(collection(db, collectionName), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id: ref.id };
  } catch (err) {
    return { error: normalizeError(err) };
  }
}

/**
 * Cria ou substitui documento com ID específico
 * @param {string} collectionName
 * @param {string} id
 * @param {object} data
 * @returns {Promise<{success}|{error}>}
 */
export async function setDocument(collectionName, id, data) {
  try {
    await setDoc(doc(db, collectionName, id), {
      ...data,
      updatedAt: serverTimestamp(),
    });
    return { success: true };
  } catch (err) {
    return { error: normalizeError(err) };
  }
}

/**
 * Atualiza campos específicos de um documento (merge parcial)
 * @param {string} collectionName
 * @param {string} id
 * @param {object} data - apenas os campos a atualizar
 * @returns {Promise<{success}|{error}>}
 */
export async function updateDocument(collectionName, id, data) {
  try {
    await updateDoc(doc(db, collectionName, id), {
      ...data,
      updatedAt: serverTimestamp(),
    });
    return { success: true };
  } catch (err) {
    return { error: normalizeError(err) };
  }
}

/**
 * Remove um documento por ID
 * @param {string} collectionName
 * @param {string} id
 * @returns {Promise<{success}|{error}>}
 */
export async function deleteDocument(collectionName, id) {
  try {
    await deleteDoc(doc(db, collectionName, id));
    return { success: true };
  } catch (err) {
    return { error: normalizeError(err) };
  }
}

// ─── Tempo Real ───────────────────────────────────────────────────────────────

/**
 * Escuta mudanças em tempo real em uma coleção (onSnapshot)
 * Usado na folha de pagamento para observar alterações ao vivo
 *
 * @param {string}   collectionName
 * @param {function} onData   - callback({ data: Array })
 * @param {function} onError  - callback({ error })
 * @param {Array}    filters  - [{ field, op, value }] (opcional)
 * @returns {function} unsubscribe — chame no cleanup do useEffect
 *
 * @example
 * useEffect(() => {
 *   const unsub = subscribeToCollection('employees', ({ data }) => setEmployees(data));
 *   return () => unsub();
 * }, []);
 */
export function subscribeToCollection(collectionName, onData, onError, filters = []) {
  let q = collection(db, collectionName);

  if (filters.length > 0) {
    const constraints = filters.map(({ field, op, value }) => where(field, op, value));
    q = query(q, ...constraints);
  }

  return onSnapshot(
    q,
    (snap) => onData({ data: snap.docs.map(serializeDoc) }),
    (err)  => onError?.({ error: normalizeError(err) })
  );
}

/**
 * Escuta mudanças em tempo real em um documento específico
 * @param {string}   collectionName
 * @param {string}   id
 * @param {function} onData
 * @param {function} onError
 * @returns {function} unsubscribe
 */
export function subscribeToDocument(collectionName, id, onData, onError) {
  return onSnapshot(
    doc(db, collectionName, id),
    (snap) => {
      if (snap.exists()) onData({ data: serializeDoc(snap) });
      else onError?.({ error: { code: 'not-found' } });
    },
    (err) => onError?.({ error: normalizeError(err) })
  );
}
