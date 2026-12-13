/**
 * 统一错误类型：页面层只认 ApiError，不再各自判断 wx 错误/HTTP 状态。
 * code 与后端业务错误码对齐（见 Nova 后端契约）：
 * 10001 参数错误 / 10002 未登录 / 10003 无权限 / 10004 不存在 / 10005 状态冲突
 * 10006 超时 / 10007 账号密码错误 / 10008 登录过期 / 10500 内部错误
 */
export const ERR = {
  PARAM: 10001,
  UNAUTHENTICATED: 10002,
  FORBIDDEN: 10003,
  NOT_FOUND: 10004,
  CONFLICT: 10005,
  TIMEOUT: 10006,
  BAD_CREDENTIALS: 10007,
  LOGIN_EXPIRED: 10008,
  INTERNAL: 10500,
} as const;

export type ApiErrorKind = 'business' | 'http' | 'network' | 'timeout' | 'auth';

export interface ApiErrorInit {
  code: number;
  message: string;
  kind?: ApiErrorKind;
  httpStatus?: number;
  requestId?: string;
  module?: string;
  reason?: string;
  cause?: unknown;
}

export class ApiError extends Error {
  readonly code: number;
  readonly kind: ApiErrorKind;
  readonly httpStatus?: number;
  /** 服务端回传的 requestId（body.requestId），排查问题时带上它 */
  readonly requestId?: string;
  readonly module?: string;
  readonly reason?: string;
  readonly cause?: unknown;

  constructor(init: ApiErrorInit) {
    super(init.message);
    this.name = 'ApiError';
    Object.setPrototypeOf(this, ApiError.prototype);
    this.code = init.code;
    this.kind = init.kind ?? 'business';
    this.httpStatus = init.httpStatus;
    this.requestId = init.requestId;
    this.module = init.module;
    this.reason = init.reason;
    this.cause = init.cause;
  }

  /** 是否登录失效（未登录/登录过期），client 的自动处理以此为准 */
  get isAuthExpired(): boolean {
    return this.code === ERR.UNAUTHENTICATED || this.code === ERR.LOGIN_EXPIRED;
  }
}

export function isApiError(e: unknown): e is ApiError {
  return e instanceof ApiError;
}
