import { getCartItems, cartTotalAmount, cartItemKey, setCartQty } from '../../core/store/cart';
import { formatYuan } from '../../utils/money';
import { payOrder, submitOrder } from '../../services/ordering';
import { getGuestCount, setGuestCount } from '../../core/store/dining';
import { getTableContext } from '../../core/context/table-context';
import { isApiError } from '../../core/request/errors';

interface CartItemView {
  key: string;
  name: string;
  skuName: string;
  specText: string;
  qty: number;
  amountText: string;
}

Page({
  onNavBack() { wx.navigateBack({ delta: 1 }); },
  data: {
    items: [] as CartItemView[],
    totalText: '¥0.00',
    guestCount: 1,
    tableName: '',
    remark: '',
    submitting: false,
    empty: true,
  },

  onShow() {
    this.refresh();
  },

  /** 从购物车存储重渲染明细与合计（增减/删除后调用） */
  refresh() {
    const items = getCartItems().map((i) => ({
      key: cartItemKey(i),
      name: i.name,
      skuName: i.skuName,
      specText: i.specText,
      qty: i.qty,
      amountText: formatYuan(i.unitPrice * i.qty),
    }));
    this.setData({
      items,
      totalText: formatYuan(cartTotalAmount()),
      empty: items.length === 0,
      guestCount: getGuestCount() ?? 1,
      tableName: getTableContext()?.tableName ?? '',
    });
  },

  /** 行内步进器增减数量：减到 0 即移除该行（setCartQty 内部处理） */
  onItemQtyChange(e: WechatMiniprogram.CustomEvent<{ value: number }>) {
    const idx = Number(e.currentTarget.dataset.index);
    const item = this.data.items[idx];
    if (!item) return;
    setCartQty(item.key, Number(e.detail.value) || 0);
    this.refresh();
  },

  onGuestCountChange(e: WechatMiniprogram.CustomEvent<{ value: number }>) {
    const n = Number(e.detail.value) || 1;
    this.setData({ guestCount: n });
    setGuestCount(n);
  },

  onRemarkChange(e: WechatMiniprogram.CustomEvent<{ value: string }>) {
    this.setData({ remark: e.detail.value });
  },

  async doSubmit(payNow: boolean) {
    if (this.data.submitting || this.data.empty) return;
    this.setData({ submitting: true });
    try {
      const order = await submitOrder({ guestCount: this.data.guestCount, remark: this.data.remark || undefined, payNow });
      if (payNow) {
        const result = await payOrder(order.id);
        wx.showToast({ title: result === 'paid' ? '支付成功' : '已下单，待支付', icon: 'none' });
      }
      wx.redirectTo({ url: `/pages/order-status/index?id=${order.id}` });
    } catch (e) {
      wx.showToast({ title: isApiError(e) ? e.message : '提交失败，请重试', icon: 'none' });
    } finally {
      this.setData({ submitting: false });
    }
  },

  onSubmitAndPay() {
    void this.doSubmit(true);
  },

  onSubmitOnly() {
    void this.doSubmit(false);
  },

  onGoMenu() {
    wx.navigateBack({
      delta: 1,
      fail: () => wx.redirectTo({ url: '/pages/menu/index' }),
    });
  },
});
