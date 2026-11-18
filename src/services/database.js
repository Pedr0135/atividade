const LOCAL_CACHE_PREFIX = 'futurovest_db_cache';

function getStorage() {
  if (typeof window === 'undefined') return null;
  return window.localStorage;
}

function getCacheKey(tableName) {
  return `${LOCAL_CACHE_PREFIX}:${tableName}`;
}

function readLocalCache(tableName) {
  const storage = getStorage();
  if (!storage) return [];

  try {
    const raw = storage.getItem(getCacheKey(tableName));
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.warn(`[database] Falha ao ler cache local da tabela "${tableName}"`, error);
    return [];
  }
}

function writeLocalCache(tableName, rows) {
  const storage = getStorage();
  if (!storage) return;

  try {
    storage.setItem(getCacheKey(tableName), JSON.stringify(rows));
  } catch (error) {
    console.warn(`[database] Falha ao salvar cache local da tabela "${tableName}"`, error);
  }
}

function buildLocalRecord(record) {
  return {
    ...record,
    id: record?.id ?? `local_${Date.now()}_${Math.random().toString(16).slice(2)}`,
    updatedAt: record?.updatedAt ?? new Date().toISOString(),
  };
}

export async function getSupabaseClient() {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return null;
  }

  try {
    const { createClient } = await import('@supabase/supabase-js');
    return createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  } catch (error) {
    console.warn('[database] Supabase não está instalado ou não pode ser inicializado.', error);
    return null;
  }
}

export async function listRecords(tableName, options = {}) {
  const client = await getSupabaseClient();

  if (client) {
    const { data, error } = await client.from(tableName).select('*');

    if (error) {
      console.warn(`[database] Erro ao listar "${tableName}" no Supabase:`, error.message);
      return { data: options.defaultValue ?? readLocalCache(tableName) };
    }

    const rows = data ?? [];
    writeLocalCache(tableName, rows);
    return { data: rows };
  }

  const cached = readLocalCache(tableName);
  return { data: cached.length > 0 ? cached : (options.defaultValue ?? []) };
}

export async function saveRecord(tableName, record, options = {}) {
  const client = await getSupabaseClient();
  const payload = buildLocalRecord(record);

  if (client) {
    const isUpdate = Boolean(record?.id || options.id);
    const query = client.from(tableName);
    const { data, error } = isUpdate
      ? await query.upsert([{ ...payload, id: record?.id ?? options.id }]).select()
      : await query.insert([payload]).select();

    if (error) {
      console.warn(`[database] Falha ao salvar "${tableName}" no Supabase:`, error.message);
      return { data: payload };
    }

    const nextRow = data?.[0] ?? payload;
    writeLocalCache(tableName, [...readLocalCache(tableName).filter(item => item.id !== nextRow.id), nextRow]);
    return { data: nextRow };
  }

  const localRows = readLocalCache(tableName);
  const index = localRows.findIndex(item => item.id === payload.id);
  const nextRows = index >= 0
    ? localRows.map(item => (item.id === payload.id ? payload : item))
    : [...localRows, payload];

  writeLocalCache(tableName, nextRows);
  return { data: payload };
}

export async function updateRecord(tableName, id, changes) {
  const current = readLocalCache(tableName);
  const nextRecord = { ...current.find(item => item.id === id), ...changes, id, updatedAt: new Date().toISOString() };

  return saveRecord(tableName, nextRecord, { id });
}

export async function deleteRecord(tableName, id) {
  const client = await getSupabaseClient();

  if (client) {
    const { error } = await client.from(tableName).delete().eq('id', id);
    if (error) {
      console.warn(`[database] Falha ao excluir "${tableName}" no Supabase:`, error.message);
      return { success: false };
    }
    return { success: true };
  }

  const rows = readLocalCache(tableName).filter(item => item.id !== id);
  writeLocalCache(tableName, rows);
  return { success: true };
}

export function syncLocalCollection(tableName, rows) {
  writeLocalCache(tableName, Array.isArray(rows) ? rows : []);
  return rows;
}

export default {
  getSupabaseClient,
  listRecords,
  saveRecord,
  updateRecord,
  deleteRecord,
  syncLocalCollection,
};
