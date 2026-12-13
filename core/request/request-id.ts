/**
 * RequestID 生成/校验。
 * 后端规则：请求头 X-Request-ID，客户端可传合法值（≤64 字符，仅 [A-Za-z0-9._-]），
 * 服务端沿用并在响应头与 body.requestId 回传，用于全链路追踪。
 */
const VALID = /^[A-Za-z0-9._-]{1,64}$/;

export function isValidRequestId(id: string): boolean {
  return VALID.test(id);
}

/** 形如 mp-19f2c3a1b2-3f9k2pz7x8q1，总长 < 40，符合后端字符集 */
export function generateRequestId(): string {
  const ts = Date.now().toString(36);
  const rand =
    Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10);
  return `mp-${ts}-${rand}`.slice(0, 64);
}
