import { parseScene } from '../../utils/query';

/**
 * 扫码桌台上下文：只保存「扫码解析出的现场信息」并透传给后端。
 * 多门店/租户权限一律后端校验——前端不拿这里的 storeId/tenantId 做任何权限判断，
 * X-Store-Id 也只是提示头，后端以 qrToken 解析结果为准。
 */
export interface TableContext {
  /** 公开接口路径必带（/public/tenants/{tenantId}/...），来自桌码 resolve 的权威返回 */
  tenantId?: string;
  storeId: string;
  storeName?: string;
  tableId?: string;
  tableName?: string;
  qrToken: string;
  menuVersion?: string;
  /** resolve 返回：已开台 / 已有进行中订单 */
  opened?: boolean;
  /** resolve 返回的开台人数（可选） */
  guestCount?: number;
}

const STORAGE_KEY = 'nova_table_context';

let current: TableContext | undefined;

export function getTableContext(): TableContext | undefined {
  if (current) return current;
  try {
    const saved = wx.getStorageSync(STORAGE_KEY) as TableContext | '';
    if (saved && typeof saved === 'object' && saved.qrToken) current = saved;
  } catch { /* ignore */ }
  return current;
}

export function setTableContext(ctx: TableContext): void {
  current = ctx;
  try {
    wx.setStorageSync(STORAGE_KEY, ctx);
  } catch { /* ignore */ }
}

export function clearTableContext(): void {
  current = undefined;
  try {
    wx.removeStorageSync(STORAGE_KEY);
  } catch { /* ignore */ }
}

export interface LaunchOptionsLike {
  query?: Record<string, string | undefined>;
  scene?: number;
}

/**
 * 从启动/再次进入参数里提取原始扫码信息（尚未经后端 resolve 校验）。
 * 支持：query.t / query.qrToken、scene 编码串、直传 storeId+tableId 的调试形式。
 */
export function extractScanParams(options: LaunchOptionsLike): { qrToken?: string; tenantId?: string; storeId?: string; tableId?: string } {
  const q = options.query ?? {};
  const fromScene = parseScene(q.scene);
  const qrToken = q.t ?? q.qrToken ?? fromScene.t ?? fromScene.qrToken;
  const tenantIdRaw = q.tenantId ?? fromScene.tenantId;
  const storeIdRaw = q.storeId ?? fromScene.storeId;
  const tableIdRaw = q.tableId ?? fromScene.tableId;
  return {
    qrToken,
    tenantId: tenantIdRaw || undefined,
    storeId: storeIdRaw || undefined,
    tableId: tableIdRaw || undefined,
  };
}

/** app onLaunch/onShow 调用：有新扫码参数时返回 true（上层应重新 resolve 并跳点餐页） */
export function acceptLaunchOptions(options: LaunchOptionsLike): boolean {
  const scan = extractScanParams(options);
  if (!scan.qrToken) return false;
  const existing = getTableContext();
  if (existing && existing.qrToken === scan.qrToken) return false;
  // 先落一个待 resolve 的上下文占位，launch 页会调后端 resolve 补全权威数据
  setTableContext({
    tenantId: scan.tenantId ?? existing?.tenantId,
    storeId: scan.storeId ?? existing?.storeId ?? '',
    tableId: scan.tableId,
    qrToken: scan.qrToken,
  });
  return true;
}
