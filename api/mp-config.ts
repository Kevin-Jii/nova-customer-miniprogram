/**
 * 门店小程序配置（后台可配）。
 * GET /api/v1/public/tenants/{tenantId}/stores/{storeId}/mp-config
 * baseURL 已含 /api/v1，这里只写相对路径。
 * 点餐页顶部品牌图取 banners[].imageUrl；没有配置就不展示。
 */
import { alova, send } from '../core/request/client';
import type { StoreMpConfig } from './types';

export function getStoreMpConfig(tenantId: string, storeId: string): Promise<StoreMpConfig> {
  return send<StoreMpConfig>(
    alova.Get(`/public/tenants/${tenantId}/stores/${storeId}/mp-config`, {
      name: 'store-mp-config',
      cacheFor: { mode: 'restore', expire: 5 * 60 * 1000, tag: `t${tenantId}-store-${storeId}` },
      meta: { auth: 'optional' },
    }),
  );
}
