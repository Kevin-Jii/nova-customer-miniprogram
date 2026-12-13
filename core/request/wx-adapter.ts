import type { AlovaRequestAdapter, ProgressUpdater, RequestElements } from 'alova';
import type { Method } from 'alova';

/**
 * 自研微信小程序请求适配器（alova 官方只有 uniapp/taro 适配器，无原生小程序版）。
 * 实现 AlovaRequestAdapter：(elements, method) => { response, headers, onDownload, onUpload, abort }
 * - 默认走 wx.request；
 * - method.config.requestType = 'upload' | 'download' 时走 wx.uploadFile / wx.downloadFile
 *   （框架完整性：上传头像、下载小票等场景预留，点餐主流程暂未用到）；
 * - timeout 取 method.config.timeout，未设时由 alova 全局 timeout 兜底传入同一字段。
 * 响应统一成 WxResponse 形状交给 client.ts 的 responded 处理（HTTP 状态码不算失败，
 * 与 fetch 语义一致：网络层失败才 reject，业务判断在 responded 里做）。
 */
export interface WxRequestConfig {
  requestType?: 'request' | 'upload' | 'download';
  timeout?: number;
}

export interface WxResponse {
  statusCode: number;
  /** request/upload 时为解析后的 body；download 时为 { tempFilePath } */
  data: unknown;
  header: Record<string, string>;
}

type AnyMethod = Method<any>;

function normalizeHeader(h: Record<string, string> | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!h) return out;
  for (const k of Object.keys(h)) out[k.toLowerCase()] = h[k];
  return out;
}

export const wxRequestAdapter: AlovaRequestAdapter<WxRequestConfig, WxResponse, Record<string, string>> = (
  elements: RequestElements,
  method: AnyMethod,
) => {
  const config = (method.config ?? {}) as WxRequestConfig;
  const requestType = config.requestType ?? 'request';
  const timeout = config.timeout;

  let task: { abort: () => void } | undefined;
  let downloadHandler: ProgressUpdater | undefined;
  let uploadHandler: ProgressUpdater | undefined;
  let lastHeader: Record<string, string> = {};

  const response = () =>
    new Promise<WxResponse>((resolve, reject) => {
      if (requestType === 'upload') {
        const data = (elements.data ?? {}) as { filePath?: string; name?: string; formData?: Record<string, unknown> };
        const t = wx.uploadFile({
          url: elements.url,
          filePath: data.filePath ?? '',
          name: data.name ?? 'file',
          formData: data.formData as Record<string, string> | undefined,
          header: elements.headers,
          timeout,
          success: (res) => {
            let body: unknown = res.data;
            if (typeof res.data === 'string') {
              try { body = JSON.parse(res.data); } catch { body = res.data; }
            }
            resolve({ statusCode: res.statusCode, data: body, header: lastHeader });
          },
          fail: (err) => reject(new Error(err.errMsg)),
        });
        task = t;
        t.onProgressUpdate((p) => uploadHandler?.(p.totalBytesSent, p.totalBytesExpectedToSend));
        return;
      }

      if (requestType === 'download') {
        const t = wx.downloadFile({
          url: elements.url,
          header: elements.headers,
          timeout,
          success: (res) => {
            resolve({ statusCode: res.statusCode, data: { tempFilePath: res.tempFilePath }, header: lastHeader });
          },
          fail: (err) => reject(new Error(err.errMsg)),
        });
        task = t;
        t.onProgressUpdate((p) => downloadHandler?.(p.totalBytesWritten, p.totalBytesExpectedToWrite));
        return;
      }

      const t = wx.request({
        url: elements.url,
        method: elements.type as WechatMiniprogram.RequestOption['method'],
        data: elements.data as WechatMiniprogram.RequestOption['data'],
        header: elements.headers,
        timeout,
        dataType: 'json',
        success: (res) => {
          lastHeader = normalizeHeader(res.header as Record<string, string>);
          resolve({ statusCode: res.statusCode, data: res.data, header: lastHeader });
        },
        fail: (err) => reject(new Error(err.errMsg)),
      });
      task = t;
      // RequestTask.onProgressUpdate 在部分基础库/类型版本中存在，typings 未收录时用可选调用兜底
      const progressTask = t as unknown as {
        onProgressUpdate?: (cb: (p: { totalBytesReceived: number; totalBytesExpectedToReceive: number }) => void) => void;
      };
      progressTask.onProgressUpdate?.((p) => downloadHandler?.(p.totalBytesReceived, p.totalBytesExpectedToReceive));
    });

  return {
    response,
    headers: () => Promise.resolve(lastHeader),
    onDownload: (handler: ProgressUpdater) => {
      downloadHandler = handler;
    },
    onUpload: (handler: ProgressUpdater) => {
      uploadHandler = handler;
    },
    abort: () => {
      task?.abort();
    },
  };
};
