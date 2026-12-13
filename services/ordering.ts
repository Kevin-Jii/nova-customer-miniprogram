import { getMenu as apiGetMenu, invalidateMenuCache } from '../api/menu';
import { getStoreMpConfig } from '../api/mp-config';
import { resolveTable } from '../api/table';
import { createOrder, getOrder } from '../api/order';
import { payOrderWechat } from '../api/pay';
import { exchangeWechatOpenid } from '../api/auth';
import { getSession, setSession } from '../core/session/session';
import type { OrderDTO, PublishedMenu } from '../api/types';
import { getTableContext, setTableContext } from '../core/context/table-context';
import { clearCart, getCartItems } from '../core/store/cart';
import { MOCK_ENABLED } from '../config/env';

/**
 * 点餐门面：页面只调这里，不直接拼 api/cart/context。
 * 金额：购物车金额仅展示，订单金额以 createOrder 返回的服务端定价为准。
 */
export async function resolveAndSetContext(qrToken: string) {
  const dto = await resolveTable(qrToken);
  setTableContext({
    tenantId: dto.tenantId,
    storeId: dto.store.id,
    storeName: dto.store.name,
    tableId: dto.table?.id,
    tableName: dto.table?.name,
    qrToken: dto.qrToken,
    menuVersion: dto.menuVersion,
    opened: Boolean(dto.opened),
    guestCount: dto.guestCount && dto.guestCount >= 1 ? dto.guestCount : undefined,
  });
  return dto;
}

export async function loadMenu(forceRefresh = false): Promise<PublishedMenu> {
  const ctx = getTableContext();
  if (!ctx?.storeId) throw new Error('缺少门店上下文，请重新扫码');
  if (forceRefresh) await invalidateMenuCache();
  const menu = await apiGetMenu(ctx.tenantId ?? '', ctx.storeId);
  // resolve 给的菜单版本若与已发布不一致，清缓存重拉一次（防吃到旧菜单）
  if (ctx.menuVersion && menu.version !== ctx.menuVersion) {
    await invalidateMenuCache();
    return apiGetMenu(ctx.tenantId ?? '', ctx.storeId);
  }
  return menu;
}

/** 点餐页顶部品牌图。后台没配、或接口失败时返回空数组，页面不留空位。 */
export async function loadStoreBanners(): Promise<string[]> {
  const ctx = getTableContext();
  if (!ctx?.storeId) return [];
  try {
    const cfg = await getStoreMpConfig(ctx.tenantId ?? '', ctx.storeId);
    return (cfg.banners ?? []).map((b) => b.imageUrl).filter((url) => !!url);
  } catch {
    return [];
  }
}

const RECENT_ORDERS_KEY = 'nova_recent_orders';

export function rememberOrder(orderId: string): void {
  try {
    const list = (wx.getStorageSync(RECENT_ORDERS_KEY) as string[] | '') || [];
    const arr = Array.isArray(list) ? list : [];
    if (!arr.includes(orderId)) arr.unshift(orderId);
    wx.setStorageSync(RECENT_ORDERS_KEY, arr.slice(0, 20));
  } catch { /* ignore */ }
}

export function recentOrderIds(): string[] {
  try {
    const list = wx.getStorageSync(RECENT_ORDERS_KEY) as string[] | '';
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export interface SubmitOptions {
  guestCount?: number;
  remark?: string;
  /** 提交并支付：后端支付成功后才打印菜品单 */
  payNow?: boolean;
}

export async function submitOrder(options: SubmitOptions = {}): Promise<OrderDTO> {
  const ctx = getTableContext();
  if (!ctx?.storeId) throw new Error('缺少门店上下文，请重新扫码');
  const cartItems = getCartItems();
  if (cartItems.length === 0) throw new Error('购物车是空的');
  const order = await createOrder({
    tenantId: ctx.tenantId,
    storeId: ctx.storeId,
    tableId: ctx.tableId,
    qrToken: ctx.qrToken,
    guestCount: options.guestCount,
    remark: options.remark,
    payNow: options.payNow,
    items: cartItems.map((i) => ({
      productId: i.productId,
      skuId: i.skuId,
      qty: i.qty,
      modifierItemIds: i.modifiers.map((m) => m.id),
    })),
  });
  rememberOrder(order.id);
  clearCart();
  return order;
}

export function fetchOrder(orderId: string): Promise<OrderDTO> {
  const ctx = getTableContext();
  return getOrder(orderId, ctx?.qrToken);
}

/**
 * JSAPI 支付必填 openid，但点餐/支付全程免登录——处理顺序：
 * 1) session 里缓存过 openid（登录返回或上次换取）直接用；
 * 2) 没有则静默 wx.login 拿 code → 调 auth 的 code 换 openid 接口（不建登录态、不打扰用户），
 *    换到后缓存进 session 供下次复用。mock 模式下该接口返回假 openid。
 */
export async function ensureOpenid(): Promise<string> {
  const cached = getSession().openid;
  if (cached) return cached;
  const { code } = await wx.login();
  if (!code) throw new Error('wx.login 未返回 code，无法获取 openid');
  const { openid } = await exchangeWechatOpenid(code);
  setSession({ openid });
  return openid;
}

/** 拉起微信支付：mock 模式下不调 wx.requestPayment，直接视为成功（mock 适配器已置 paid） */
export async function payOrder(orderId: string): Promise<'paid' | 'cancelled'> {
  const params = await payOrderWechat(orderId, await ensureOpenid());
  if (MOCK_ENABLED || params.mock) return 'paid';
  try {
    await wx.requestPayment({
      timeStamp: params.timeStamp,
      nonceStr: params.nonceStr,
      package: params.package,
      signType: params.signType,
      paySign: params.paySign,
    });
    return 'paid';
  } catch (e) {
    const msg = e instanceof Error ? e.message : '';
    if (msg.includes('cancel')) return 'cancelled';
    throw e;
  }
}
