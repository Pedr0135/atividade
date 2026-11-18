import { useState, useEffect, useCallback } from 'react';

/**
 * useLocalStorage — Hook genérico de persistência local
 *
 * - Hidrata o estado lendo do localStorage ao montar (SSR-safe)
 * - Sincroniza automaticamente qualquer mutação para garantir continuidade entre sessões
 * - Escuta o evento 'storage' para sincronizar entre abas do navegador
 *
 * @param {string} key          - chave no localStorage
 * @param {*}      initialValue - valor padrão se não houver dado salvo
 * @returns {[value, setValue, removeValue]}
 *
 * @example
 * const [filters, setFilters] = useLocalStorage('futurovest_filters', {});
 */
export function useLocalStorage(key, initialValue) {
  // Hidratação inicial — lê do localStorage ou usa initialValue
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = localStorage.getItem(key);
      return item !== null ? JSON.parse(item) : initialValue;
    } catch (err) {
      console.warn(`[useLocalStorage] Erro ao ler "${key}":`, err);
      return initialValue;
    }
  });

  // Sincroniza para o localStorage sempre que o valor mudar
  useEffect(() => {
    try {
      if (storedValue === undefined) {
        localStorage.removeItem(key);
      } else {
        localStorage.setItem(key, JSON.stringify(storedValue));
      }
    } catch (err) {
      console.warn(`[useLocalStorage] Erro ao salvar "${key}":`, err);
    }
  }, [key, storedValue]);

  // Sincroniza entre abas via evento 'storage'
  useEffect(() => {
    function handleStorageEvent(e) {
      if (e.key === key && e.newValue !== null) {
        try {
          setStoredValue(JSON.parse(e.newValue));
        } catch {
          // ignora valores inválidos de outras abas
        }
      }
    }
    window.addEventListener('storage', handleStorageEvent);
    return () => window.removeEventListener('storage', handleStorageEvent);
  }, [key]);

  // Remove o item do localStorage e reseta para initialValue
  const removeValue = useCallback(() => {
    localStorage.removeItem(key);
    setStoredValue(initialValue);
  }, [key, initialValue]);

  return [storedValue, setStoredValue, removeValue];
}
