/**
 * 登录类接口套不进 tenants/stores 路径族，以下为拟定路径（/public/auth/...），
 * 待后端按 public 路径族补齐，第二阶段联调为准。
 */
import { alova, send } from '../core/request/client';
import type { UserProfile, WechatLoginRequest, WechatLoginResponse, WechatOpenidResponse } from './types';

/** 微信登录：登录接口本身不带 token（auth=none） */
export function wechatLogin(req: WechatLoginRequest): Promise<WechatLoginResponse> {
  return send<WechatLoginResponse>(
    alova.Post('/public/auth/wechat-login', req, { meta: { auth: 'none' } }),
  );
}

/**
 * code 换 openid（不建登录态）：JSAPI 支付必填 openid，未登录用户下单支付前
 * 由 services/ordering 静默 wx.login 后调这里换取。拟定接口，待后端补齐。
 */
export function exchangeWechatOpenid(code: string): Promise<WechatOpenidResponse> {
  return send<WechatOpenidResponse>(
    alova.Post('/public/auth/wechat-openid', { code }, { meta: { auth: 'none' } }),
  );
}

/** 当前登录用户：required——没登录/过期由 client 统一发事件，不自动跳登录页 */
export function getMe(): Promise<UserProfile> {
  return send<UserProfile>(alova.Get('/public/auth/me', { meta: { auth: 'required' } }));
}
