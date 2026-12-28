// ─── database.js — Camada de acesso a dados ───────────────────────────────────
// Primário : API local SQLite (server/index.js) via fetch
// Fallback : localStorage (offline / sem servidor)
// Firebase : pronto para integração — veja seção FIREBASE FALLBACK ao final
//
// A UI nunca chama fetch diretamente — usa as funções exportadas aqui.

const API_BASE = '/api';
const CACHE_PREFIX = 'futurovest_db_cache';

// ─── localStorage helpers ─────────────────────────────────────────────────────

function readCache(table) {
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}:${table}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeCache(table, rows) {
  try {
    localStorage.setItem(`${CACHE_PREFIX}:${table}`, JSON.stringify(rows));
  } catch {
    // quota excedida — ignora silenciosamente
  }
}

// ─── HTTP helper ──────────────────────────────────────────────────────────────

async function apiRequest(method, path, body) {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const err = new Error(payload.message || 'Erro na requisição.');
    err.code = payload.error || 'api-error';
    err.status = response.status;
    throw err;
  }

  return payload;
}

// Verifica se a API local está disponível
async function isApiAvailable() {
  try {
    const res = await fetch(`${API_BASE}/health`, { credentials: 'include' });
    return res.ok;
  } catch {
    return false;
  }
}

// ─── CRUD genérico ────────────────────────────────────────────────────────────

/**
 * Lista todos os registros de uma tabela
 * Tenta a API local primeiro; cai para localStorage se offline
 */
export async function listRecords(table, options = {}) {
  try {
    const payload = await apiRequest('GET', `/${table}`);
    const rows = payload.data ?? payload[table] ?? [];
    writeCache(table, rows);
    return { data: rows };
  } catch (err) {
    // API indisponível — usa cache local
    if (err.status === undefined) {
      const cached = readCache(table);
      return { data: cached.length > 0 ? cached : (options.defaultValue ?? []) };
    }
    return { data: options.defaultValue ?? [], error: err.message };
  }
}

/**
 * Salva (cria ou atualiza) um registro
 */
export async function saveRecord(table, record, options = {}) {
  const isUpdate = Boolean(record?.id || options.id);
  const id = record?.id || options.id;

  try {
    const payload = isUpdate
      ? await apiRequest('PUT', `/${table}/${id}`, record)
      : await apiRequest('POST', `/${table}`, record);

    const saved = payload.data ?? payload;

    // Atualiza cache local
    const cached = readCache(table);
    const next = isUpdate
      ? cached.map((item) => (item.id === id ? saved : item))
      : [saved, ...cached];
    writeCache(table, next);

    return { data: saved };
  } catch (err) {
    // Fallback localStorage
    if (err.status === undefined) {
      const localRecord = {
        ...record,
        id: id || `local_${Date.now()}_${Math.random().toString(16).slice(2)}`,
        updatedAt: new Date().toISOString(),
      };
      const cached = readCache(table);
      const next = isUpdate
        ? cached.map((item) => (item.id === id ? localRecord : item))
        : [localRecord, ...cached];
      writeCache(table, next);
      return { data: localRecord };
    }
    return { data: null, error: err.message };
  }
}

/**
 * Atualiza campos específicos de um registro existente
 */
export async function updateRecord(table, id, changes) {
  try {
    const payload = await apiRequest('PATCH', `/${table}/${id}`, changes);
    const updated = payload.data ?? payload;

    const cached = readCache(table);
    writeCache(table, cached.map((item) => (item.id === id ? { ...item, ...updated } : item)));

    return { data: updated };
  } catch (err) {
    if (err.status === undefined) {
      const cached = readCache(table);
      const current = cached.find((item) => item.id === id) ?? {};
      const updated = { ...current, ...changes, id, updatedAt: new Date().toISOString() };
      writeCache(table, cached.map((item) => (item.id === id ? updated : item)));
      return { data: updated };
    }
    return { data: null, error: err.message };
  }
}

/**
 * Remove um registro por ID
 */
export async function deleteRecord(table, id) {
  try {
    await apiRequest('DELETE', `/${table}/${id}`);
    writeCache(table, readCache(table).filter((item) => item.id !== id));
    return { success: true };
  } catch (err) {
    if (err.status === undefined) {
      writeCache(table, readCache(table).filter((item) => item.id !== id));
      return { success: true };
    }
    return { success: false, error: err.message };
  }
}

/**
 * Sobrescreve o cache local de uma tabela (útil para seed inicial)
 */
export function syncLocalCollection(table, rows) {
  writeCache(table, Array.isArray(rows) ? rows : []);
  return rows;
}

// ─── FIREBASE FALLBACK ────────────────────────────────────────────────────────
// Para ativar o Firebase como fallback em produção:
// 1. Importe getFirestore, collection, getDocs, addDoc, etc. de 'firebase/firestore'
// 2. Importe { db } de '../services/firebase' (já existe em firebase/legacy/)
// 3. Substitua o bloco `catch (err) { if (err.status === undefined)` por chamadas Firestore
// O contrato de retorno { data } / { error } permanece idêntico — a UI não muda.

export default { listRecords, saveRecord, updateRecord, deleteRecord, syncLocalCollection, isApiAvailable };
