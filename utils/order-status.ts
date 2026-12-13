import type { OrderStatus } from '../api/types';

/**
 * 顾客端订单状态展示（全小程序唯一映射，页面不要再各写一份 STATUS_TEXT）。
 * 状态词汇是顾客视角的聚合状态（pending_payment/paid/preparing/served/completed/cancelled），
 * 由后端订单状态映射而来，定义见 api/types 的 OrderStatus。
 */

/** 状态 → 顾客可见文案 */
export const ORDER_STATUS_TEXT: Record<OrderStatus, string> = {
  pending_payment: '待支付',
  paid: '已支付',
  preparing: '制作中',
  served: '已上菜',
  completed: '已完成',
  cancelled: '已取消',
};

/** 状态 → 进度条步骤序号（订单状态页的步骤条用） */
export const ORDER_STATUS_STEP: Record<OrderStatus, number> = {
  pending_payment: 0,
  paid: 1,
  preparing: 2,
  served: 3,
  completed: 3,
  cancelled: 0,
};

/** 取状态文案；未知状态回退显示原文（列表页按字符串查时用） */
export function orderStatusText(status: string): string {
  return (ORDER_STATUS_TEXT as Record<string, string>)[status] ?? status;
}

/** 是否终态（已完成/已取消）：订单状态页据此停止轮询 */
export function isOrderFinished(status: OrderStatus): boolean {
  return status === 'completed' || status === 'cancelled';
}
