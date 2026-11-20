import { useState, useEffect, useRef } from 'react';
import { subscribeToCollection } from '../services/firestore.service';

/**
 * useRealtimeCollection — Listener em tempo real para uma coleção Firestore
 *
 * Usa onSnapshot internamente e faz cleanup automático ao desmontar.
 * Ideal para folha de pagamento e qualquer dado que muda frequentemente.
 *
 * @param {string} collectionName - nome da coleção
 * @param {Array}  filters        - [{ field, op, value }] (opcional)
 * @returns {{ data, loading, error }}
 *
 * @example
 * // Observa alterações na folha de pagamento em tempo real
 * const { data: employees, loading } = useRealtimeCollection('employees');
 */
export function useRealtimeCollection(collectionName, filters = []) {
  const [data,    setData]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  // Ref para evitar re-subscribe desnecessário se filters mudar por referência
  const filtersKey = JSON.stringify(filters);
  const unsubRef   = useRef(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    // Cancela listener anterior antes de criar novo
    if (unsubRef.current) unsubRef.current();

    unsubRef.current = subscribeToCollection(
      collectionName,
      ({ data: docs }) => {
        setData(docs);
        setLoading(false);
      },
      ({ error: err }) => {
        setError(err);
        setLoading(false);
      },
      filters
    );

    // Cleanup: cancela o listener ao desmontar ou quando a coleção/filtros mudarem
    return () => {
      if (unsubRef.current) unsubRef.current();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collectionName, filtersKey]);

  return { data, loading, error };
}
