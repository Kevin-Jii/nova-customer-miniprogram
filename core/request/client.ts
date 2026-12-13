import { createAlova } from './alova-runtime';
import type { Method } from 'alova';
import { BASE_URL, MOCK_ENABLED, REQUEST_TIMEOUT } from '../../config/env';
import type { ApiResponse } from '../../api/types';
import { clearToken, clearSession, getToken } from '../session/session';
import { getTableContext } from '../context/table-context';
import { ApiError, ERR } from './errors';
import { generateRequestId, isValidRequestId } from './request-id';
import { bus } from './emitter';
import { wxRequestAdapter } from './wx-adapter';
import type { WxResponse } from './wx-adapter';
import { mockAdapter } from './mock-adapter';
import { wxStorageAdapter } from './storage-adapter';

/**
 * 请求元信息（通过 alova method 的 meta 传递）：
 * - auth: 'none' 绝不带 token（如微信登录）；'optional' 有就带没有就不带（默认，游客接口）；
 *         'required' 没 token 直接抛 10002 并发登录引导事件（仅登录后功能用）。
 * - requestId: 指定后复用（排查/与后端约定场景）；不传则自动生成。
 * - idempotencyKey: 下单等写操作传入，写入 Idempotency-Key 头防重复提交。
 * - headers: 业务自定义头（如订单查询的 X-Table-Token）。
 */
export interface RequestMeta {
  auth?: 'none' | 'optional' | 'required';
  requestId?: string;
  idempotencyKey?: string;
  headers?: Record<string, string>;
}

declare module 'alova' {
  interface AlovaCustomTypes {
    meta: RequestMeta;
  }
}

function metaOf(method: Method<any>): RequestMeta {
  return (method.meta ?? {}) as RequestMeta;
}

/**
 * 全局 alova 实例。
 * - baseURL 已含 /api/v1 前缀（见 config/env.ts），api 层只写 /public/... 相对路径。
 * - 无 statesHook：alova v3 的 Method 本身是 thenable，直接 await 即可；
 *   页面状态桥接走自研 use-request.ts，不依赖 useRequest（它需要框架 statesHook）。
 * - l2Cache 用 wx storage 适配器支撑 restore 持久缓存（菜单）。
 * - cacheFor 全局只给 GET 设 60s 内存短缓存兜底；菜单在 api 层单独设 restore 5 分钟。
 */
export const alova = createAlova({
  baseURL: BASE_URL,
  timeout: REQUEST_TIMEOUT,
  requestAdapter: MOCK_ENABLED ? mockAdapter : wxRequestAdapter,
  l2Cache: wxStorageAdapter,
  cacheFor: { GET: 60_000 },
  cacheLogger: false,

  /** 请求前统一处理：Token 注入 / RequestID / 幂等键 / 门店提示头 / 自定义头 */
  beforeRequest(method) {
    const meta = metaOf(method);
    const headers: Record<string, string> = { ...(method.config.headers ?? {}) };

    // 1) Token 自动注入（可选鉴权核心）：none 不带；optional 有才带；required 没 token 直接拦截
    const auth = meta.auth ?? 'optional';
    if (auth !== 'none') {
      const token = getToken();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      } else if (auth === 'required') {
        bus.emit('auth:required', { url: method.url });
        throw new ApiError({
          code: ERR.UNAUTHENTICATED,
          kind: 'auth',
          message: '需要登录后才能使用此功能',
        });
      }
    }

    // 2) RequestID：meta 指定且合法则复用，否则生成；后端会沿用并回传 body.requestId
    const requestId = meta.requestId && isValidRequestId(meta.requestId) ? meta.requestId : generateRequestId();
    headers['X-Request-ID'] = requestId;
    method.config.meta = { ...meta, requestId };

    // 3) 幂等键（下单防重）
    if (meta.idempotencyKey) headers['Idempotency-Key'] = meta.idempotencyKey;

    // 4) 门店提示头：仅作提示，后端以 qrToken 解析+校验为准，前端不做租户权限判断
    const ctx = getTableContext();
    if (ctx?.storeId) headers['X-Store-Id'] = String(ctx.storeId);

    // 5) 业务自定义头
    if (meta.headers) Object.assign(headers, meta.headers);

    method.config.headers = headers;
  },

  responded: {
    /** 双层处理：先 HTTP 状态，再业务信封 code；成功只把 data 交给上层 */
    onSuccess(response: WxResponse, method) {
      const meta = metaOf(method);
      const body = (response.data ?? null) as ApiResponse<unknown> | null;
      const requestId = body?.requestId ?? response.header?.['x-request-id'] ?? meta.requestId;

      if (response.statusCode >= 200 && response.statusCode < 300) {
        if (body && typeof body.code === 'number') {
          if (body.code === 0) return body.data;
          throw new ApiError({
            code: body.code,
            message: body.message || '请求失败',
            kind: 'business',
            httpStatus: response.statusCode,
            requestId,
            module: body.module,
            reason: body.reason,
          });
        }
        return body; // 非信封响应（如下载）原样返回
      }

      // HTTP 错误但带信封：按信封业务码抛（10002/10008 等走统一过期处理）
      if (body && typeof body.code === 'number' && body.code !== 0) {
        throw new ApiError({
          code: body.code,
          message: body.message || `请求失败（HTTP ${response.statusCode}）`,
          kind: 'business',
          httpStatus: response.statusCode,
          requestId,
          module: body.module,
          reason: body.reason,
        });
      }
      throw new ApiError({
        code: response.statusCode >= 500 ? ERR.INTERNAL : ERR.PARAM,
        message: `请求失败（HTTP ${response.statusCode}）`,
        kind: 'http',
        httpStatus: response.statusCode,
        requestId,
      });
    },

    /** 网络层失败（wx.request fail / 超时 / abort）：归一成 ApiError 后必须再抛，否则 alova 会当成功 */
    onError(error: unknown, method) {
      if (error instanceof ApiError) throw error;
      const meta = metaOf(method);
      const msg = error instanceof Error ? error.message : String(error ?? '');
      if (/timeout/i.test(msg)) {
        throw new ApiError({
          code: ERR.TIMEOUT,
          kind: 'timeout',
          message: '请求超时，请稍后重试',
          requestId: meta.requestId,
          cause: error,
        });
      }
      throw new ApiError({
        code: 0,
        kind: 'network',
        message: '网络异常，请检查网络后重试',
        requestId: meta.requestId,
        cause: error,
      });
    },
  },
});

/** 克隆一个 method（登录过期匿名重试用）：同 url/类型/配置/数据重新发出 */
function cloneMethod<T>(method: Method<any>): Method<any> {
  return method.context.Request({
    url: method.url,
    method: method.type,
    data: method.data,
    ...(method.config as Record<string, unknown>),
  }) as Method<any>;
}

/**
 * 统一发送入口（api 层全部走这里），承载「登录过期自动处理」：
 * 收到 10002/10008 时——
 * - auth='optional'（游客接口）：清掉失效 token 后以匿名身份自动重试一次，对上层透明；
 * - auth='required'：清 session + 发 'auth:expired' 事件，上层决定是否引导登录，绝不自动跳登录页；
 * - auth='none'：原样抛出。
 * TODO(第二阶段): 后端 refresh 接口上线后，required 分支先走 session.refreshSession() 续期重试。
 */
export async function send<T>(method: Method<any>): Promise<T> {
  const meta = metaOf(method);
  const auth = meta.auth ?? 'optional';
  try {
    return (await method) as T;
  } catch (e) {
    if (!(e instanceof ApiError) || !e.isAuthExpired) throw e;

    if (auth === 'required') {
      clearSession();
      bus.emit('auth:expired', { code: e.code, url: method.url });
      throw e;
    }
    if (auth === 'optional') {
      clearToken(); // token 已失效：清掉后匿名重试一次（本地标记防循环，不会二次重试）
      return (await cloneMethod<T>(method)) as T;
    }
    throw e;
  }
}
