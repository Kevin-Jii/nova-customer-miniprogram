import type { Method } from 'alova';
import { isApiError } from './errors';
import { send as sendMethod } from './client';

/**
 * 页面层轻量请求 helper（替代 alova useRequest —— 它需要框架 statesHook，
 * 原生小程序无对应实现；这里直接 await Method 并把状态桥接进 Page.setData）。
 * - factory 每次 send 都新建 method（配合 client.send 的过期重试语义）；
 * - 页面 onUnload 时自动 abort 在途请求并吞掉后续回调，避免卸载后 setData 警告。
 */
export interface UseRequestOptions<T> {
  /** data 写入的 setData key，默认 'data' */
  dataKey?: string;
  loadingKey?: string;
  errorKey?: string;
  immediate?: boolean;
  onSuccess?: (data: T) => void;
  onError?: (error: unknown) => void;
}

export interface UseRequestHandle<T> {
  send: () => Promise<T | undefined>;
  abort: () => void;
}

interface PageLike {
  setData: (data: Record<string, unknown>) => void;
  onUnload?: () => void;
  [key: string]: unknown;
}

export function useRequest<T>(
  page: PageLike,
  factory: () => Method<any>,
  options: UseRequestOptions<T> = {},
): UseRequestHandle<T> {
  const dataKey = options.dataKey ?? 'data';
  const loadingKey = options.loadingKey ?? 'loading';
  const errorKey = options.errorKey ?? 'error';
  let current: Method<any> | undefined;
  let unloaded = false;

  const originalOnUnload = page.onUnload?.bind(page);
  page.onUnload = () => {
    unloaded = true;
    current?.abort();
    originalOnUnload?.();
  };

  const handle: UseRequestHandle<T> = {
    async send() {
      const method = factory();
      current = method;
      if (!unloaded) page.setData({ [loadingKey]: true, [errorKey]: null });
      try {
        const data = await sendMethod<T>(method);
        if (unloaded) return undefined;
        page.setData({ [dataKey]: data, [loadingKey]: false });
        options.onSuccess?.(data);
        return data;
      } catch (e) {
        if (unloaded) return undefined;
        page.setData({ [loadingKey]: false, [errorKey]: isApiError(e) ? e.message : '请求失败' });
        options.onError?.(e);
        return undefined;
      } finally {
        if (current === method) current = undefined;
      }
    },
    abort() {
      current?.abort();
      current = undefined;
    },
  };

  if (options.immediate) void handle.send();
  return handle;
}
