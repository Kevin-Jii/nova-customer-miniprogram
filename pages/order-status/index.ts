import type { OrderDTO } from '../../api/types';
import { fetchOrder, payOrder } from '../../services/ordering';
import { orderMethod, printReceipt } from '../../api/order';
import { getTableContext } from '../../core/context/table-context';
import { useRequest } from '../../core/request/use-request';
import { formatYuan } from '../../utils/money';
import { ORDER_STATUS_STEP, ORDER_STATUS_TEXT, isOrderFinished } from '../../utils/order-status';
import { isApiError } from '../../core/request/errors';

Page({
  onNavBack() { wx.navigateBack({ delta: 1 }); },
  data: {
    loading: true,
    error: '',
    order: null as OrderDTO | null,
    statusText: '',
    activeStep: 0,
    totalText: '',
    paying: false,
  },

  _orderId: '',
  _timer: 0 as number,

  onLoad(query: Record<string, string>) {
    this._orderId = query.id ?? '';
    if (!this._orderId) {
      this.setData({ loading: false, error: '缺少订单号' });
      return;
    }
    // 首次加载走 useRequest（卸载自动 abort）；后续轮询走 service
    const ctx = getTableContext();
    const req = useRequest<OrderDTO>(this as never, () => orderMethod(this._orderId, ctx?.qrToken), {
      dataKey: 'order',
      onSuccess: (order) => this.applyOrder(order),
      onError: (e) => this.setData({ error: isApiError(e) ? e.message : '订单加载失败' }),
    });
    void req.send();
    this._timer = setInterval(() => void this.poll(), 5000) as unknown as number;
  },

  onUnload() {
    if (this._timer) clearInterval(this._timer);
  },

  applyOrder(order: OrderDTO) {
    this.setData({
      loading: false,
      order,
      statusText: ORDER_STATUS_TEXT[order.status],
      activeStep: ORDER_STATUS_STEP[order.status],
      totalText: formatYuan(order.payableAmount),
    });
    if (isOrderFinished(order.status)) {
      if (this._timer) clearInterval(this._timer);
    }
  },

  async poll() {
    if (!this._orderId) return;
    try {
      this.applyOrder(await fetchOrder(this._orderId));
    } catch { /* 轮询失败静默，等下个周期 */ }
  },

  async onPay() {
    if (this.data.paying) return;
    this.setData({ paying: true });
    try {
      const result = await payOrder(this._orderId);
      wx.showToast({ title: result === 'paid' ? '支付成功' : '已取消支付', icon: 'none' });
      await this.poll();
      if (result === 'paid') this.askReceipt();
    } catch (e) {
      wx.showToast({ title: isApiError(e) ? e.message : '支付失败', icon: 'none' });
    } finally {
      this.setData({ paying: false });
    }
  },

  // 结账后询问是否需要小票：需要才打到前台打印机，不需要不打。
  askReceipt() {
    wx.showModal({
      title: '支付成功',
      content: '是否需要结账小票？',
      confirmText: '打印小票',
      cancelText: '不需要',
      success: (res) => {
        if (!res.confirm) return;
        const ctx = getTableContext();
        printReceipt(this._orderId, ctx?.qrToken)
          .then(() => wx.showToast({ title: '小票已发送到前台', icon: 'none' }))
          .catch(() => wx.showToast({ title: '打印失败，请联系服务员', icon: 'none' }));
      },
    });
  },

  onBackToMenu() {
    wx.navigateBack({
      delta: 1,
      fail: () => wx.redirectTo({ url: '/pages/menu/index' }),
    });
  },
});
