import { useState, useCallback } from 'react';
import {
  getAll,
  getById,
  createDoc,
  updateDocument,
  deleteDocument,
  queryDocs,
} from '../services/firestore.service';

/**
 * useFirestore — Hook de CRUD reativo para uma coleção Firestore
 *
 * Gerencia estados de loading, error e data automaticamente.
 * A UI só precisa chamar as actions — nunca o service diretamente.
 *
 * @param {string} collectionName - nome da coleção no Firestore
 * @returns {{ data, loading, error, fetchAll, fetchById, create, update, remove, query }}
 *
 * @example
 * const { data: products, loading, create } = useFirestore('products');
 */
export function useFirestore(collectionName) {
  const [data,    setData]    = useState([]);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  // Limpa erro anterior antes de cada operação
  function startOp() {
    setLoading(true);
    setError(null);
  }

  function endOp(err = null) {
    setLoading(false);
    if (err) setError(err);
  }

  // Busca todos os documentos da coleção
  const fetchAll = useCallback(async () => {
    startOp();
    const result = await getAll(collectionName);
    if (result.error) { endOp(result.error); return; }
    setData(result.data);
    endOp();
  }, [collectionName]);

  // Busca com filtros dinâmicos
  const fetchQuery = useCallback(async (filters, sortBy, limitTo) => {
    startOp();
    const result = await queryDocs(collectionName, filters, sortBy, limitTo);
    if (result.error) { endOp(result.error); return; }
    setData(result.data);
    endOp();
  }, [collectionName]);

  // Busca documento por ID — retorna o item sem alterar data[]
  const fetchById = useCallback(async (id) => {
    startOp();
    const result = await getById(collectionName, id);
    endOp(result.error || null);
    return result.data || null;
  }, [collectionName]);

  // Cria documento e atualiza estado local otimisticamente
  const create = useCallback(async (docData) => {
    startOp();
    const result = await createDoc(collectionName, docData);
    if (result.error) { endOp(result.error); return null; }
    // Adiciona ao estado local com o ID gerado
    const newItem = { id: result.id, ...docData };
    setData(prev => [newItem, ...prev]);
    endOp();
    return result.id;
  }, [collectionName]);

  // Atualiza documento e reflete no estado local
  const update = useCallback(async (id, docData) => {
    startOp();
    const result = await updateDocument(collectionName, id, docData);
    if (result.error) { endOp(result.error); return false; }
    setData(prev => prev.map(item => item.id === id ? { ...item, ...docData } : item));
    endOp();
    return true;
  }, [collectionName]);

  // Remove documento do Firestore e do estado local
  const remove = useCallback(async (id) => {
    startOp();
    const result = await deleteDocument(collectionName, id);
    if (result.error) { endOp(result.error); return false; }
    setData(prev => prev.filter(item => item.id !== id));
    endOp();
    return true;
  }, [collectionName]);

  return {
    data,
    loading,
    error,
    fetchAll,
    fetchQuery,
    fetchById,
    create,
    update,
    remove,
    // Permite sobrescrever data externamente (ex: onSnapshot)
    setData,
  };
}
