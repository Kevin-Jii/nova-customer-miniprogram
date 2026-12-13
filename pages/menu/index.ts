import type { ModifierItem, Product, PublishedMenu, SpecOption } from '../../api/types';
import { loadMenu, loadStoreBanners } from '../../services/ordering';
import { getTableContext } from '../../core/context/table-context';
import { getGuestCount, isTableOpened } from '../../core/store/dining';
import {
  addToCart,
  cartItemKey,
  cartTotalAmount,
  cartTotalCount,
  clearCart,
  getCartItems,
  setCartQty,
} from '../../core/store/cart';
import { formatYuan, yuanText } from '../../utils/money';
import { isApiError } from '../../core/request/errors';

interface ProductView extends Product {
  priceText: string;
  priceNum: string;
  needsSpec: boolean;
  cartQty: number;
}

interface SectionView {
  id: string;
  name: string;
  products: ProductView[];
}

interface FlyBall {
  id: number;
  left: number;
  top: number;
  animX: WechatMiniprogram.AnimationExportResult | null;
  animY: WechatMiniprogram.AnimationExportResult | null;
}

interface DetailState {
  product: Product;
  skuId: string;
  specOptionIds: Record<string, string>;
  modifierIds: string[];
  qty: number;
}

interface ChipView {
  id: string;
  name: string;
  extra: string;
  selected: boolean;
}

interface DetailGroupView {
  id: string;
  name: string;
  required: boolean;
  multi: boolean;
  chips: ChipView[];
}

interface CartLineView {
  key: string;
  name: string;
  specText: string;
  qty: number;
  amountText: string;
  thumb: string;
  hasImage: boolean;
}

function toView(product: Product, qty: Record<string, number>): ProductView {
  const cents = product.skus.find((s) => s.isDefault)?.price ?? product.skus[0]?.price ?? 0;
  return {
    ...product,
    priceText: formatYuan(cents),
    priceNum: yuanText(cents),
    needsSpec: needsSpec(product),
    cartQty: qty[product.id] ?? 0,
  };
}

function needsSpec(product: Product): boolean {
  if (product.skus.length > 1) return true;
  if (product.specGroups.some((g) => g.options.length > 0)) return true;
  if (product.modifierGroups.some((g) => g.items.length > 0)) return true;
  return false;
}

function extraLabel(cents?: number): string {
  if (!cents) return '';
  return `+${formatYuan(cents)}`;
}

Page({
  data: {
    loading: true,
    error: '',
    storeName: '',
    tableName: '',
    guestCount: 0,
    categories: [] as PublishedMenu['categories'],
    activeCategoryId: '',
    keyword: '',
    searching: false,
    sections: [] as SectionView[],
    banners: [] as string[],
    listIntoView: '',
    catIntoView: '',
    flies: [] as FlyBall[],
    cartCount: 0,
    cartAmountText: '¥0.00',
    cartLines: [] as CartLineView[],
    cartSheetHeight: '320rpx',
    cartVisible: false,
    detailVisible: false,
    detailName: '',
    detailImage: '',
    detailGroups: [] as DetailGroupView[],
    detailQty: 1,
    detailPriceText: '¥0.00',
    detailCanAdd: false,
  },

  _menu: null as PublishedMenu | null,
  _detail: null as DetailState | null,
  _qtyByProduct: {} as Record<string, number>,

  _noContext: false,
  _needGuests: false,
  _sectionTops: [] as number[],
  _sectionIds: [] as string[],
  _scrollLockUntil: 0,
  _pendingInto: '',
  _flySeq: 0,

  onLoad() {
    const ctx = getTableContext();
    // 未开台且本机还没人数 → 去选人数；已开台可直接点餐
    if (ctx?.qrToken && !isTableOpened() && !getGuestCount()) {
      this._needGuests = true;
      this.setData({ loading: false });
      return;
    }
    if (!ctx?.qrToken) {
      // Skyline 下页面首帧完成前（onLoad 里）立即 reLaunch 会触发
      // "routeDone with a webviewId is not found" 的路由时序错误，
      // 无桌码时改走 onReady 跳转（见下方 onReady）。
      this._noContext = true;
      this.setData({ loading: false });
      return;
    }
    this.setData({ storeName: ctx.storeName ?? '', tableName: ctx.tableName ?? '', guestCount: getGuestCount() ?? 0 });
    void this.refreshMenu();
  },

  onReady() {
    if (this._noContext) {
      this._noContext = false;
      wx.reLaunch({ url: '/pages/launch/index' });
    } else if (this._needGuests) {
      this._needGuests = false;
      wx.redirectTo({ url: '/pages/guest-count/index' });
    }
  },

  onEditGuests() {
    wx.navigateTo({ url: '/pages/guest-count/index?from=menu' });
  },

  onShow() {
    this.refreshCartBar();
    const g = getGuestCount();
    if (g && g !== this.data.guestCount) this.setData({ guestCount: g });
  },

  async refreshMenu() {
    this.setData({ loading: true, error: '' });
    try {
      const [menu, banners] = await Promise.all([loadMenu(), loadStoreBanners()]);
      this._menu = menu;
      const activeCategoryId = this.data.activeCategoryId || menu.categories[0]?.id || '';
      this.setData({
        loading: false,
        categories: menu.categories,
        activeCategoryId,
        storeName: menu.store.name,
        banners,
      });
      this.refreshCartBar(true);
    } catch (e) {
      this.setData({ loading: false, error: isApiError(e) ? e.message : '菜单加载失败，请重试' });
    }
  },

  applyFilter() {
    const menu = this._menu;
    if (!menu) return;
    const keyword = this.data.keyword.trim();
    const qty = this._qtyByProduct;
    let sections: SectionView[];
    if (keyword) {
      const products = menu.products.filter((p) => p.name.includes(keyword)).map((p) => toView(p, qty));
      sections = products.length ? [{ id: 'search', name: '搜索结果', products }] : [];
    } else {
      sections = menu.categories
        .map((c) => ({
          id: c.id,
          name: c.name,
          products: menu.products.filter((p) => p.categoryId === c.id).map((p) => toView(p, qty)),
        }))
        .filter((s) => s.products.length > 0);
    }
    this.setData({ sections, searching: !!keyword }, () => {
      wx.nextTick(() => this.measureSections());
    });
  },

  measureSections() {
    const query = wx.createSelectorQuery().in(this);
    query.select('.menu-list').boundingClientRect();
    query.select('.menu-list').scrollOffset();
    query.selectAll('.menu-section-block').boundingClientRect();
    query.exec((res) => {
      const list = res[0] as { top: number } | null;
      const offset = res[1] as { scrollTop: number } | null;
      const blocks = (res[2] ?? []) as { top: number }[];
      if (!list || !blocks.length) {
        this._sectionTops = [];
        this._sectionIds = [];
        return;
      }
      const base = (offset?.scrollTop ?? 0) - list.top;
      this._sectionTops = blocks.map((b) => b.top + base);
      this._sectionIds = this.data.sections.map((s) => s.id);
      const pending = this._pendingInto;
      if (pending) {
        this._pendingInto = '';
        this.setData({ listIntoView: `sec-${pending}` });
      }
    });
  },

  onCategoryTap(e: WechatMiniprogram.TouchEvent) {
    const id = String(e.currentTarget.dataset.id ?? '');
    if (!id) return;
    const wasSearching = this.data.keyword.trim().length > 0;
    this._scrollLockUntil = Date.now() + 480;
    this.data.keyword = '';
    this.data.activeCategoryId = id;
    if (wasSearching) {
      this._pendingInto = id;
      this.setData({ keyword: '', activeCategoryId: id, catIntoView: `cat-${id}`, listIntoView: '' });
      this.applyFilter();
      return;
    }
    this.setData({ activeCategoryId: id, catIntoView: `cat-${id}`, listIntoView: '' }, () => {
      this.setData({ listIntoView: `sec-${id}` });
    });
  },

  onListScroll(e: WechatMiniprogram.ScrollViewScroll) {
    if (Date.now() < this._scrollLockUntil || this.data.searching) return;
    if (this.data.listIntoView) {
      this.setData({ listIntoView: '' });
      return;
    }
    if (!this._sectionTops.length) {
      this.measureSections();
      return;
    }
    const scrollTop = e.detail.scrollTop;
    let current = this._sectionIds[0] ?? '';
    for (let i = 0; i < this._sectionTops.length; i++) {
      if (this._sectionTops[i] <= scrollTop + 24) current = this._sectionIds[i];
      else break;
    }
    if (current && current !== this.data.activeCategoryId) {
      this.setData({ activeCategoryId: current, catIntoView: `cat-${current}` });
    }
  },

  onSearchChange(e: WechatMiniprogram.CustomEvent<{ value: string }>) {
    const keyword = e.detail.value;
    this.data.keyword = keyword;
    this.setData({ keyword });
    this.applyFilter();
  },

  refreshCartBar(rebuild = false) {
    const items = getCartItems();
    const qtyByProduct: Record<string, number> = {};
    for (const item of items) qtyByProduct[item.productId] = (qtyByProduct[item.productId] ?? 0) + item.qty;
    this._qtyByProduct = qtyByProduct;
    const lines: CartLineView[] = items.map((item) => {
      const product = this._menu?.products.find((p) => p.id === item.productId);
      return {
        key: cartItemKey(item),
        name: item.name,
        specText: [item.skuName, item.specText].filter(Boolean).join(' '),
        qty: item.qty,
        amountText: formatYuan(item.unitPrice * item.qty),
        thumb: product?.imageUrl || item.name.slice(0, 1),
        hasImage: Boolean(product?.imageUrl),
      };
    });
    const next: Record<string, unknown> = {
      cartCount: cartTotalCount(),
      cartAmountText: formatYuan(cartTotalAmount()),
      cartLines: lines,
      cartSheetHeight: `${Math.min(Math.max(lines.length, 1) * 160, 520)}rpx`,
      cartVisible: lines.length === 0 ? false : this.data.cartVisible,
    };
    if (!rebuild && this.data.sections.length > 0) {
      next.sections = this.data.sections.map((sec) => ({
        ...sec,
        products: sec.products.map((p) => ({ ...p, cartQty: qtyByProduct[p.id] ?? 0 })),
      }));
    }
    this.setData(next);
    if (rebuild) this.applyFilter();
  },

  onProductTap(e: WechatMiniprogram.TouchEvent) {
    const id = String(e.currentTarget.dataset.id ?? '');
    const product = this._menu?.products.find((p) => p.id === id);
    if (!product || product.soldOut || !needsSpec(product)) return;
    this.openDetail(product);
  },

  onInlinePlus(e: WechatMiniprogram.TouchEvent) {
    const id = String(e.currentTarget.dataset.id ?? '');
    const product = this._menu?.products.find((p) => p.id === id);
    if (!product || product.soldOut) return;
    if (needsSpec(product)) {
      this.openDetail(product);
      return;
    }
    const sku = product.skus.find((s) => s.isDefault) ?? product.skus[0];
    if (!sku) return;
    const current = getCartItems().find((i) => i.productId === product.id && i.skuId === sku.id && !i.specText);
    if ((current?.qty ?? 0) >= 99) return;
    addToCart(
      {
        productId: product.id,
        skuId: sku.id,
        name: product.name,
        skuName: sku.name,
        unitPrice: sku.price,
        specText: '',
        modifiers: [],
        comboId: product.type === 'combo' ? product.id : undefined,
      },
      1,
    );
    this.flyFrom(`#plus-${id}`);
    this.refreshCartBar();
  },

  onInlineMinus(e: WechatMiniprogram.TouchEvent) {
    const id = String(e.currentTarget.dataset.id ?? '');
    const product = this._menu?.products.find((p) => p.id === id);
    if (!product) return;
    const sku = product.skus.find((s) => s.isDefault) ?? product.skus[0];
    const line = getCartItems().find((i) => i.productId === product.id && i.skuId === sku?.id && !i.specText);
    if (!line) return;
    setCartQty(cartItemKey(line), line.qty - 1);
    this.refreshCartBar();
  },

  openDetail(product: Product) {
    const sku = product.skus.find((s) => s.isDefault) ?? product.skus[0];
    const specOptionIds: Record<string, string> = {};
    for (const g of product.specGroups) {
      if (g.required && g.options[0]) specOptionIds[g.id] = g.options[0].id;
    }
    this._detail = { product, skuId: sku?.id ?? '', specOptionIds, modifierIds: [], qty: 1 };
    this.setData({ detailVisible: true, cartVisible: false });
    this.publishDetail();
  },

  selectionComplete(d: DetailState): boolean {
    if (d.product.skus.length > 0 && !d.skuId) return false;
    for (const g of d.product.specGroups) {
      if (g.required && g.options.length > 0 && !d.specOptionIds[g.id]) return false;
    }
    return true;
  },

  buildGroups(d: DetailState): DetailGroupView[] {
    const groups: DetailGroupView[] = [];
    if (d.product.skus.length > 1) {
      groups.push({
        id: 'sku',
        name: '规格',
        required: true,
        multi: false,
        chips: d.product.skus.map((sku) => ({
          id: sku.id,
          name: sku.name,
          extra: '',
          selected: sku.id === d.skuId,
        })),
      });
    }
    for (const g of d.product.specGroups) {
      if (g.options.length === 0) continue;
      groups.push({
        id: g.id,
        name: g.name,
        required: g.required,
        multi: false,
        chips: g.options.map((opt) => ({
          id: opt.id,
          name: opt.name,
          extra: extraLabel(opt.priceDelta),
          selected: d.specOptionIds[g.id] === opt.id,
        })),
      });
    }
    for (const g of d.product.modifierGroups) {
      if (g.items.length === 0) continue;
      groups.push({
        id: g.id,
        name: g.name,
        required: false,
        multi: true,
        chips: g.items.map((item) => ({
          id: item.id,
          name: item.name,
          extra: extraLabel(item.price),
          selected: d.modifierIds.includes(item.id),
        })),
      });
    }
    return groups;
  },

  priceOf(d: DetailState): { unitPrice: number; specText: string } {
    const sku = d.product.skus.find((s) => s.id === d.skuId);
    let price = sku?.price ?? 0;
    const parts: string[] = [];
    for (const g of d.product.specGroups) {
      const opt = g.options.find((o: SpecOption) => o.id === d.specOptionIds[g.id]);
      if (opt) {
        price += opt.priceDelta ?? 0;
        parts.push(opt.name);
      }
    }
    for (const g of d.product.modifierGroups) {
      for (const item of g.items) {
        if (d.modifierIds.includes(item.id)) {
          price += item.price;
          parts.push(item.name);
        }
      }
    }
    return { unitPrice: price, specText: parts.join(' ') };
  },

  publishDetail() {
    const d = this._detail;
    if (!d) return;
    const computed = this.priceOf(d);
    this.setData({
      detailName: d.product.name,
      detailImage: d.product.imageUrl ?? '',
      detailGroups: this.buildGroups(d),
      detailQty: d.qty,
      detailPriceText: formatYuan(computed.unitPrice * d.qty),
      detailCanAdd: this.selectionComplete(d),
    });
  },

  onChipTap(e: WechatMiniprogram.TouchEvent) {
    const d = this._detail;
    if (!d) return;
    const groupId = String(e.currentTarget.dataset.groupId ?? '');
    const chipId = String(e.currentTarget.dataset.chipId ?? '');
    const multi = e.currentTarget.dataset.multi === true || e.currentTarget.dataset.multi === 'true';
    if (groupId === 'sku') {
      d.skuId = chipId;
    } else if (multi) {
      const index = d.modifierIds.indexOf(chipId);
      if (index >= 0) d.modifierIds.splice(index, 1);
      else d.modifierIds.push(chipId);
    } else {
      d.specOptionIds[groupId] = chipId;
    }
    this.publishDetail();
  },

  onDetailQtyChange(e: WechatMiniprogram.CustomEvent<{ value: number }>) {
    if (!this._detail) return;
    this._detail.qty = Number(e.detail.value) || 1;
    this.publishDetail();
  },

  onDetailClose() {
    this.setData({ detailVisible: false });
  },

  onAddToCart() {
    const d = this._detail;
    if (!d || !this.selectionComplete(d)) {
      wx.showToast({ title: '请选择规格', icon: 'none' });
      return;
    }
    const computed = this.priceOf(d);
    const sku = d.product.skus.find((s) => s.id === d.skuId);
    if (!sku) return;
    const modifiers: ModifierItem[] = [];
    for (const g of d.product.modifierGroups) {
      for (const item of g.items) if (d.modifierIds.includes(item.id)) modifiers.push(item);
    }
    addToCart(
      {
        productId: d.product.id,
        skuId: sku.id,
        name: d.product.name,
        skuName: sku.name,
        unitPrice: computed.unitPrice,
        specText: computed.specText,
        modifiers,
        comboId: d.product.type === 'combo' ? d.product.id : undefined,
      },
      d.qty,
    );
    this.flyFrom('#detail-add', () => {
      this.setData({ detailVisible: false });
      this.refreshCartBar();
    });
  },

  flyFrom(selector: string, done?: () => void) {
    const query = wx.createSelectorQuery().in(this);
    query.select(selector).boundingClientRect();
    query.select('.cart-icon').boundingClientRect();
    query.exec((res) => {
      const from = res[0] as { left: number; top: number; width: number; height: number } | null;
      const to = res[1] as { left: number; top: number; width: number; height: number } | null;
      if (from && to && from.width && to.width) {
        const size = 16;
        const sx = from.left + from.width / 2 - size / 2;
        const sy = from.top + from.height / 2 - size / 2;
        const dx = to.left + to.width / 2 - (from.left + from.width / 2);
        const dy = to.top + to.height / 2 - (from.top + from.height / 2);
        this.launchFly(sx, sy, dx, dy);
      }
      done?.();
    });
  },

  launchFly(left: number, top: number, dx: number, dy: number) {
    const id = ++this._flySeq;
    const ball: FlyBall = { id, left, top, animX: null, animY: null };
    this.setData({ flies: this.data.flies.concat(ball) }, () => {
      const animX = wx.createAnimation({ duration: 460, timingFunction: 'linear' });
      animX.translateX(dx).step();
      const animY = wx.createAnimation({ duration: 230, timingFunction: 'ease-out' });
      animY.translateY(-88).step({ duration: 230, timingFunction: 'ease-out' });
      animY.translateY(dy).step({ duration: 230, timingFunction: 'ease-in' });
      this.setData({
        flies: this.data.flies.map((f) => (
          f.id === id ? { ...f, animX: animX.export(), animY: animY.export() } : f
        )),
      });
      setTimeout(() => {
        this.setData({ flies: this.data.flies.filter((f) => f.id !== id) });
      }, 500);
    });
  },

  onOpenCart() {
    if (this.data.cartCount === 0) {
      wx.showToast({ title: '还没有选菜', icon: 'none' });
      return;
    }
    this.setData({ cartVisible: true, detailVisible: false });
  },

  onCartClose() {
    this.setData({ cartVisible: false });
  },

  onCartQtyChange(e: WechatMiniprogram.CustomEvent<{ value: number }>) {
    const key = String(e.currentTarget.dataset.key ?? '');
    setCartQty(key, Number(e.detail.value) || 0);
    this.refreshCartBar();
  },

  onClearCart() {
    wx.showModal({
      title: '清空已选菜品',
      content: '清空后需要重新点菜',
      confirmText: '清空',
      confirmColor: '#C73E32',
      success: (res) => {
        if (!res.confirm) return;
        clearCart();
        this.setData({ cartVisible: false });
        this.refreshCartBar();
      },
    });
  },

  onGoCheckout() {
    if (this.data.cartCount === 0) {
      wx.showToast({ title: '还没有选菜', icon: 'none' });
      return;
    }
    this.setData({ cartVisible: false, detailVisible: false });
    wx.navigateTo({ url: '/pages/checkout/index' });
  },
});
