// Lightweight SQL Query Concurrency Queue + In-Memory Result Cache
// Prevents 15-30 widgets from hammering Android SQLite simultaneously on tab switches

import { apiFetch } from './apiClient';

const MAX_CONCURRENT = 4;
const CACHE_TTL_MS = 120000; // 2 minutes (auto-cleared on DB sync or manual widget refresh)

let activeCount = 0;
const pendingQueue = [];
const resultCache = new Map();
const inflightMap = new Map();

function buildCacheKey(sql, dbPath) {
  return `${dbPath || 'data/userman_active.db'}::${(sql || '').trim()}`;
}

function drainQueue() {
  while (activeCount < MAX_CONCURRENT && pendingQueue.length > 0) {
    const task = pendingQueue.shift();
    activeCount++;
    task()
      .catch(() => {})
      .finally(() => {
        activeCount--;
        drainQueue();
      });
  }
}

export function clearQueryCache() {
  resultCache.clear();
  inflightMap.clear();
}

export function runDashboardQuery(sql, dbPath = 'data/userman_active.db', { forceRefresh = false } = {}) {
  const key = buildCacheKey(sql, dbPath);

  if (!forceRefresh) {
    const cached = resultCache.get(key);
    if (cached && (Date.now() - cached.ts) < CACHE_TTL_MS) {
      return Promise.resolve(cached.data);
    }
    if (inflightMap.has(key)) {
      return inflightMap.get(key);
    }
  } else {
    resultCache.delete(key);
  }

  const promise = new Promise((resolve, reject) => {
    const execute = async () => {
      try {
        const res = await apiFetch('/api/dashboard/query', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sql,
            dbPath: dbPath || 'data/userman_active.db'
          })
        });
        const result = await res.json();
        if (result && result.success) {
          resultCache.set(key, { data: result, ts: Date.now() });
        }
        resolve(result);
      } catch (err) {
        reject(err);
      } finally {
        inflightMap.delete(key);
      }
    };

    pendingQueue.push(execute);
    drainQueue();
  });

  inflightMap.set(key, promise);
  return promise;
}
