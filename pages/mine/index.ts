import { bus } from '../../core/request/emitter';
import { clearSession, getSession, isLoggedIn, loginWithWechat } from '../../core/session/session';
import { getTableContext } from '../../core/context/table-context';
import { isApiError } from '../../core/request/errors';

Page({
  data: {
    loggedIn: false,
    nickname: '',
    avatarUrl: '',
    storeName: '',
    tableName: '',
    loggingIn: false,
  },

  _offExpired: undefined as (() => void) | undefined,

  onLoad() {
    this._offExpired = bus.on('auth:expired', () => {
      this.refresh();
      wx.showToast({ title: '登录已过期，可重新登录（不影响点餐）', icon: 'none' });
    });
  },

  onUnload() {
    this._offExpired?.();
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const session = getSession();
    const ctx = getTableContext();
    this.setData({
      loggedIn: isLoggedIn(),
      nickname: session.user?.nickname ?? '',
      avatarUrl: session.user?.avatarUrl ?? '',
      storeName: ctx?.storeName ?? '',
      tableName: ctx?.tableName ?? '',
    });
  },

  async onLogin() {
    if (this.data.loggingIn) return;
    this.setData({ loggingIn: true });
    try {
      await loginWithWechat();
      wx.showToast({ title: '登录成功', icon: 'success' });
      this.refresh();
    } catch (e) {
      wx.showToast({ title: isApiError(e) ? e.message : '登录失败', icon: 'none' });
    } finally {
      this.setData({ loggingIn: false });
    }
  },

  onLogout() {
    clearSession();
    this.refresh();
    wx.showToast({ title: '已退出登录', icon: 'none' });
  },

  onGoMenu() {
    wx.redirectTo({ url: '/pages/menu/index' });
  },
});
