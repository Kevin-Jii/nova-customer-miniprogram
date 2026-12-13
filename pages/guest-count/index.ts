import { getTableContext } from '../../core/context/table-context';
import { getGuestCount, setGuestCount } from '../../core/store/dining';

Page({
  data: {
    storeName: '',
    tableName: '',
    /** 已选人数，0 表示未选 */
    selected: 0,
    /** first=扫码后首次选择；change=点餐页进来修改 */
    mode: 'first' as 'first' | 'change',
    quickCounts: [1, 2, 3, 4, 5, 6, 7, 8],
  },

  onLoad(options: Record<string, string | undefined>) {
    const ctx = getTableContext();
    if (!ctx?.qrToken) {
      wx.reLaunch({ url: '/pages/launch/index' });
      return;
    }
    this.setData({
      storeName: ctx.storeName ?? '门店',
      tableName: ctx.tableName ?? '',
      mode: options.from === 'menu' ? 'change' : 'first',
      // 扫码进来不预选；只有从菜单「修改」回来才带上当前人数
      selected: options.from === 'menu' ? (getGuestCount() ?? 0) : 0,
    });
  },

  onNavBack() {
    wx.navigateBack({ delta: 1 });
  },

  onSelect(e: WechatMiniprogram.CustomEvent) {
    const v = Number((e.currentTarget.dataset as { count?: number }).count) || 0;
    this.setData({ selected: v });
  },

  _stepperSynced: false,

  onStepperChange(e: WechatMiniprogram.CustomEvent<{ value: number }>) {
    const n = Number(e.detail.value) || 1;
    // 步进器挂载时会把空选择同步成最小值，这次不算用户已经选过
    if (!this._stepperSynced) {
      this._stepperSynced = true;
      if (!this.data.selected && n <= 1) return;
    }
    this.setData({ selected: n });
  },

  onStart() {
    const n = this.data.selected;
    if (!n) {
      wx.showToast({ title: '请先选择用餐人数', icon: 'none' });
      return;
    }
    setGuestCount(n);
    if (this.data.mode === 'change') {
      wx.navigateBack({ delta: 1 });
    } else {
      wx.redirectTo({ url: '/pages/menu/index' });
    }
  },
});
