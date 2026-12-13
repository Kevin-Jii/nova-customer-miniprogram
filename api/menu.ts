/**
 * 路径按后端真实契约：/api/v1/public/tenants/{tenantId}/stores/{storeId}/...
 * （baseURL 已含 /api/v1，这里只写 /public/... 相对路径）
 */
import { invalidateCache } from '../core/request/alova-runtime';
import type { Method } from 'alova';
import { alova, send } from '../core/request/client';
import type { PublishedMenu } from './types';

let lastMenuMethod: Method<any> | undefined;

/**
 * 已发布菜单：restore 持久缓存 5 分钟，缓存 key 由 alova 按 url 生成（天然按租户+门店隔离），
 * tag 用门店占位——后端 resolve 返回新 menuVersion 时，调用方应先 invalidateMenuCache() 再拉取。
 * 服务端定价权威，前端只展示。
 */
export function getMenu(tenantId: string, storeId: string): Promise<PublishedMenu> {
  const method = alova.Get<PublishedMenu>(`/public/tenants/${tenantId}/stores/${storeId}/menu`, {
    name: 'public-menu',
    cacheFor: { mode: 'restore', expire: 5 * 60 * 1000, tag: `t${tenantId}-store-${storeId}` },
    meta: { auth: 'optional' },
  });
  lastMenuMethod = method as Method<any>;
  return send<PublishedMenu>(method);
}

export async function invalidateMenuCache(): Promise<void> {
  if (lastMenuMethod) await invalidateCache(lastMenuMethod);
}
