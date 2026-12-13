import type { AlovaGlobalCacheAdapter } from 'alova';

/**
 * Alova L2（restore 持久缓存）存储适配器：底层 wx storage。
 * 安全细节：clear() 只删本适配器写过的 key（维护一份索引），
 * 绝不调用 wx.clearStorageSync —— 那会连带清掉 session/购物车/桌台上下文。
 */
const INDEX_KEY = '__nova_alova_l2_keys__';

function readIndex(): string[] {
  try {
    const v = wx.getStorageSync(INDEX_KEY) as string[] | '';
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function remember(key: string): void {
  const idx = readIndex();
  if (!idx.includes(key)) {
    idx.push(key);
    try {
      wx.setStorageSync(INDEX_KEY, idx);
    } catch { /* 忽略索引写失败 */ }
  }
}

function forget(key: string): void {
  const idx = readIndex().filter((k) => k !== key);
  try {
    wx.setStorageSync(INDEX_KEY, idx);
  } catch { /* ignore */ }
}

export const wxStorageAdapter: AlovaGlobalCacheAdapter = {
  set(key: string, value: unknown) {
    wx.setStorageSync(key, value);
    remember(key);
  },
  get<T>(key: string): T | undefined {
    const v = wx.getStorageSync(key) as T | '';
    return (v === '' || v === undefined ? undefined : v) as T | undefined;
  },
  remove(key: string) {
    wx.removeStorageSync(key);
    forget(key);
  },
  clear() {
    for (const key of readIndex()) wx.removeStorageSync(key);
    wx.removeStorageSync(INDEX_KEY);
  },
};
