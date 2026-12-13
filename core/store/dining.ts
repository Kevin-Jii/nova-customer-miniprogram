import { getTableContext } from '../context/table-context';

/**
 * 用餐人数与当前桌码绑定。
 * 进店是否要选人数，以 resolve 的 opened 为准（已开台/已下单跳过）；
 * 本机只缓存用户刚选过或服务端带回的人数，换桌后自动失效。
 */
interface DiningSession {
  qrToken: string;
  guestCount: number;
}

const STORAGE_KEY = 'nova_dining_session';

function readSession(): DiningSession | undefined {
  try {
    const saved = wx.getStorageSync(STORAGE_KEY) as DiningSession | '';
    if (saved && typeof saved === 'object' && saved.qrToken) return saved;
  } catch { /* ignore */ }
  return undefined;
}

/** 当前桌的用餐人数；未选或已换桌时返回 undefined */
export function getGuestCount(): number | undefined {
  const ctx = getTableContext();
  if (!ctx?.qrToken) return undefined;
  // 本机改过的人数优先；没有才用 resolve 带回的开台人数
  const s = readSession();
  if (s && s.qrToken === ctx.qrToken && s.guestCount >= 1) return s.guestCount;
  if (ctx.guestCount && ctx.guestCount >= 1) return ctx.guestCount;
  return undefined;
}

/** 未开台重新进店时清掉本机人数，避免误当成「已经选过」 */
export function clearGuestCount(): void {
  try {
    wx.removeStorageSync(STORAGE_KEY);
  } catch { /* ignore */ }
}

export function setGuestCount(n: number): void {
  const ctx = getTableContext();
  if (!ctx?.qrToken) return;
  const guestCount = Math.max(1, Math.min(20, Math.floor(n) || 1));
  try {
    wx.setStorageSync(STORAGE_KEY, { qrToken: ctx.qrToken, guestCount } as DiningSession);
  } catch { /* ignore */ }
}

/** 该桌是否已开台（服务端权威）。已开台则不必再选人数。 */
export function isTableOpened(): boolean {
  return Boolean(getTableContext()?.opened);
}
