import type { UserProfile, WechatLoginResponse } from '../../api/types';

/**
 * 游客优先会话：没有 session 完全不影响点餐/下单/支付；
 * 登录只是可选增强（我的订单跨设备、会员价等）。token 存 wx storage。
 */
export interface Session {
  /** JSAPI 支付用 openid：登录返回或静默 code 换取后缓存，不等同于登录态 */
  openid?: string;
  accessToken?: string;
  refreshToken?: string;
  /** access token 过期时间戳（ms），后端返回 expiresIn 时换算 */
  expiresAt?: number;
  user?: UserProfile;
}

const STORAGE_KEY = 'nova_session';

let current: Session = {};

export function initSession(): Session {
  try {
    const saved = wx.getStorageSync(STORAGE_KEY) as Session | '';
    current = saved && typeof saved === 'object' ? saved : {};
  } catch {
    current = {};
  }
  return current;
}

export function getSession(): Session {
  return current;
}

export function getToken(): string | undefined {
  if (!current.accessToken) return undefined;
  if (current.expiresAt && Date.now() >= current.expiresAt) return undefined;
  return current.accessToken;
}

export function isLoggedIn(): boolean {
  return !!getToken() && !!current.user;
}

export function setSession(s: Session): void {
  current = { ...current, ...s };
  try {
    wx.setStorageSync(STORAGE_KEY, current);
  } catch { /* ignore */ }
}

export function applyLoginResponse(res: WechatLoginResponse): void {
  setSession({
    accessToken: res.accessToken,
    refreshToken: res.refreshToken,
    expiresAt: res.expiresIn ? Date.now() + res.expiresIn * 1000 : undefined,
    user: res.user,
  });
}

export function clearSession(): void {
  current = {};
  try {
    wx.removeStorageSync(STORAGE_KEY);
  } catch { /* ignore */ }
}

/** 只清 token 保留 user 展示信息（可选接口收到 10002/10008 时用） */
export function clearToken(): void {
  current = { ...current, accessToken: undefined, refreshToken: undefined, expiresAt: undefined };
  try {
    wx.setStorageSync(STORAGE_KEY, current);
  } catch { /* ignore */ }
}

/**
 * 微信登录（可选）：wx.login 拿 code → POST /public/auth/wechat-login（拟定路径）。
 * 这里用懒 require 打破 session → api/auth → request/client → session 的循环依赖，
 * 调用发生在运行期，模块早已加载完毕。
 */
export async function loginWithWechat(): Promise<UserProfile> {
  const { code } = await wx.login();
  if (!code) throw new Error('wx.login 未返回 code');
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const authApi = require('../../api/auth') as typeof import('../../api/auth');
  const res = await authApi.wechatLogin({ code });
  applyLoginResponse(res);
  return res.user;
}

/**
 * TODO(第二阶段): refresh token 续期。
 * 后端顾客端 refresh 接口尚未上线，先留签名：client 在 required 接口收到
 * 10008 时可先尝试 refreshSession()，成功则用新 token 重试，失败再走过期流程。
 */
export async function refreshSession(): Promise<boolean> {
  // TODO: POST /public/auth/refresh { refreshToken }，上线后实现
  return false;
}
