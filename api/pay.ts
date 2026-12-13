/**
 * 微信 JSAPI 支付：后端真实端点（支付 P1 已落地契约）。
 * POST /api/v1/public/tenants/{tenantId}/stores/{storeId}/orders/{orderId}/payments/wechat-jsapi
 * - 免登录：auth='none'，不带 Authorization；只带 Idempotency-Key 头 + body { openid }。
 * - 不接受金额：应付金额由服务端按订单计算，前端传金额后端也不认。
 * - 幂等：同 Idempotency-Key 2 小时内重放返回原签名参数，可安全重试。
 */
import { alova, send } from '../core/request/client';
import { generateRequestId } from '../core/request/request-id';
import { getTableContext } from '../core/context/table-context';
import type { WechatPayParams } from './types';

export function payOrderWechat(
  orderId: string,
  openid: string,
  idempotencyKey = generateRequestId(),
): Promise<WechatPayParams> {
  const ctx = getTableContext();
  const tenantId = ctx?.tenantId ?? '';
  const storeId = ctx?.storeId ?? '';
  return send<WechatPayParams>(
    alova.Post(
      `/public/tenants/${tenantId}/stores/${storeId}/orders/${orderId}/payments/wechat-jsapi`,
      { openid },
      { meta: { auth: 'none', idempotencyKey } },
    ),
  );
}
