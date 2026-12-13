import type { OrderDTO } from '../../api/types';
import { fetchOrder, recentOrderIds } from '../../services/ordering';
import { isLoggedIn } from '../../core/session/session';
import { formatYuan } from '../../utils/money';
import { orderStatusText } from '../../utils/order-status';

interface OrderView {
  id: string;
  orderNo: string;
  status: string;
  totalText: string;
  createdAt: string;
}

Page({
  data: {
    loading: false,
    orders: [] as OrderView[],
    loggedIn: false,
    empty: false,
  },

  onShow() {
    this.setData({ loggedIn: isLoggedIn() });
    void this.refresh();
  },

  async refresh() {
    // 游客：用本机保存的最近订单号逐个查询；登录用户：第二阶段接后端列表接口后合并
    const ids = recentOrderIds();
    if (ids.length === 0) {
      this.setData({ orders: [], empty: true });
      return;
    }
    this.setData({ loading: true });
    const results = await Promise.allSettled(ids.map((id) => fetchOrder(id)));
    const orders: OrderView[] = [];
    for (const r of results) {
      if (r.status !== 'fulfilled') continue;
      const o: OrderDTO = r.value;
      orders.push({
        id: o.id,
        orderNo: o.orderNo,
        status: orderStatusText(o.status),
        totalText: formatYuan(o.payableAmount),
        createdAt: o.createdAt,
      });
    }
    this.setData({ loading: false, orders, empty: orders.length === 0 });
  },

  onOrderTap(e: WechatMiniprogram.TouchEvent) {
    const id = String(e.currentTarget.dataset.id ?? '');
    wx.navigateTo({ url: `/pages/order-status/index?id=${id}` });
  },

  onGoMenu() {
    wx.redirectTo({ url: '/pages/menu/index' });
  },
});
