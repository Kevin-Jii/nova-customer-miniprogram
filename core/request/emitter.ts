/**
 * 极简事件总线：请求层与页面层解耦用。
 * 约定事件：
 * - 'auth:expired'  登录态失效且接口是 required 鉴权，页面决定是否引导登录（绝不自动跳页）
 * - 'auth:required' required 接口无 token 被拦截，页面可提示登录
 */
export type BusEvent = 'auth:expired' | 'auth:required';

type Handler = (payload?: unknown) => void;

class Emitter {
  private map = new Map<BusEvent, Set<Handler>>();

  on(event: BusEvent, handler: Handler): () => void {
    let set = this.map.get(event);
    if (!set) {
      set = new Set();
      this.map.set(event, set);
    }
    set.add(handler);
    return () => this.off(event, handler);
  }

  off(event: BusEvent, handler: Handler): void {
    this.map.get(event)?.delete(handler);
  }

  emit(event: BusEvent, payload?: unknown): void {
    this.map.get(event)?.forEach((h) => {
      try {
        h(payload);
      } catch (e) {
        console.error(`[bus] handler for ${event} failed`, e);
      }
    });
  }
}

export const bus = new Emitter();
