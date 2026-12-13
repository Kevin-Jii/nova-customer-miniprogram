import { getTableContext, setTableContext } from '../../core/context/table-context';
import { ENV_VERSION } from '../../config/env';
import { resolveAndSetContext } from '../../services/ordering';
import { clearGuestCount, setGuestCount } from '../../core/store/dining';
import { isApiError } from '../../core/request/errors';

Page({
  data: {
    loading: true,
    error: '',
    noContext: false,
    /** 开发版显示调试入口：手输真实桌码 token 进店联调（体验/正式版不出现） */
    devEntry: ENV_VERSION === 'develop',
  },

  onLoad() {
    void this.enter();
  },

  async enter() {
    const ctx = getTableContext();
    if (!ctx?.qrToken) {
      this.setData({ loading: false, noContext: true });
      return;
    }
    try {
      const dto = await resolveAndSetContext(ctx.qrToken);
      // 已开台或本桌已有进行中订单：直接进菜单，不必再选人数
      if (dto.opened) {
        if (dto.guestCount && dto.guestCount >= 1) setGuestCount(dto.guestCount);
        wx.redirectTo({ url: '/pages/menu/index' });
        return;
      }
      // 未开台：清掉本机残留人数，强制走选人数页（不要用上次默认值冒充已选）
      clearGuestCount();
      wx.redirectTo({ url: '/pages/guest-count/index' });
    } catch (e) {
      this.setData({
        loading: false,
        error: isApiError(e) ? e.message : '桌码解析失败，请重新扫码',
      });
    }
  },

  onRetry() {
    this.setData({ loading: true, error: '' });
    void this.enter();
  },

  onDevEnter() {
    wx.showModal({
      title: '调试进店',
      editable: true,
      placeholderText: '输入桌台的 qr_token（含 opened 模拟已开台）',
      success: (res) => {
        const token = (res.content ?? '').trim();
        if (!res.confirm || !token) return;
        setTableContext({ storeId: '', qrToken: token });
        this.setData({ loading: true, noContext: false });
        void this.enter();
      },
    });
  },
});
