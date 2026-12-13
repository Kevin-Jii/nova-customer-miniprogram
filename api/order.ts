/**
 * 路径按后端真实契约：/api/v1/public/tenants/{tenantId}/stores/{storeId}/...
 * （baseURL 已含 /api/v1，这里只写 /public/... 相对路径）
 */
import type { Method } from 'alova';
import { alova, send } from '../core/request/client';
import { generateRequestId } from '../core/request/request-id';
import { getTableContext } from '../core/context/table-context';
import type { CreateOrderRequest, OrderDTO } from './types';

function basePath(reqTenantId?: string, reqStoreId?: string): string {
  const ctx = getTableContext();
  const tenantId = reqTenantId ?? ctx?.tenantId ?? '';
  const storeId = reqStoreId ?? ctx?.storeId ?? '';
  return `/public/tenants/${tenantId}/stores/${storeId}`;
}

/** 提交订单：带 Idempotency-Key 防重复下单（每次调用生成新 key，重试同一单请复用同 key） */
export function createOrder(req: CreateOrderRequest, idempotencyKey = generateRequestId()): Promise<OrderDTO> {
  return send<OrderDTO>(
    alova.Post(`${basePath(req.tenantId, req.storeId)}/orders`, req, {
      meta: { auth: 'optional', idempotencyKey },
    }),
  );
}

/** 订单查询的 method 工厂（页面层 useRequest 也用它，保证全站同一条请求定义） */
export function orderMethod(orderId: string, tableToken?: string): Method<any> {
  return alova.Get<OrderDTO>(`${basePath()}/orders/${orderId}`, {
    meta: { auth: 'optional', headers: tableToken ? { 'X-Table-Token': tableToken } : undefined },
  });
}

/** 订单状态查询：游客凭 qrToken 换的 X-Table-Token 头校验归属，后端校验为准 */
export function getOrder(orderId: string, tableToken?: string): Promise<OrderDTO> {
  return send<OrderDTO>(orderMethod(orderId, tableToken));
}

/** 按需打印结账小票：结账后弹窗询问顾客，需要时调用（凭桌码校验归属） */
export function printReceipt(orderId: string, tableToken?: string): Promise<void> {
  return send<void>(
    alova.Post(`${basePath()}/orders/${orderId}/print-receipt`, {}, {
      meta: { auth: 'optional', headers: tableToken ? { 'X-Table-Token': tableToken } : undefined },
    }),
  );
}
