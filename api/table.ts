/**
 * 路径族已按后端真实契约对齐：/api/v1/public/tenants/{tenantId}/stores/{storeId}/...
 * 例外：桌码 resolve 按 qrToken 解析租户/门店，天然套不进带 tenant/store 的路径族，
 * 以下路径为拟定（/public/tables/resolve），待后端按 public 路径族补齐，第二阶段联调为准。
 */
import { alova, send } from '../core/request/client';
import type { TableContextDTO } from './types';

/** 解析桌码：qrToken 交后端校验并返回权威租户/门店/桌台/菜单版本 */
export function resolveTable(qrToken: string): Promise<TableContextDTO> {
  return send<TableContextDTO>(
    alova.Post('/public/tables/resolve', { qrToken }, { meta: { auth: 'optional' } }),
  );
}
