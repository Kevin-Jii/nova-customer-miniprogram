import { getTableContext } from '../context/table-context';

/**
 * 购物车：按 storeId+tableId 隔离持久化（换桌/换店不串单）。
 * 金额一律整数分；前端金额只做展示，提交订单后以服务端定价为权威（见 services/ordering）。
 */
export interface CartModifier {
  id: string;
  name: string;
  price: number;
}

export interface CartItem {
  productId: string;
  skuId: string;
  name: string;
  skuName: string;
  /** 单价（分）：SKU 价 + 已选规格差价 + 加料合计 */
  unitPrice: number;
  qty: number;
  /** 展示用规格/加料文案，如「微辣 · 加蛋」 */
  specText: string;
  modifiers: CartModifier[];
  comboId?: string;
}

/** 同一商品+SKU+规格+加料组合视为同一行 */
export function cartItemKey(item: Pick<CartItem, 'productId' | 'skuId' | 'specText'>): string {
  return `${item.productId}:${item.skuId}:${item.specText}`;
}

function storageKey(): string {
  const ctx = getTableContext();
  return `nova_cart_${ctx?.storeId ?? 'none'}_${ctx?.tableId ?? 'takeaway'}`;
}

let items: CartItem[] = [];
let loadedKey = '';

function load(): CartItem[] {
  const key = storageKey();
  if (key !== loadedKey) {
    loadedKey = key;
    try {
      const saved = wx.getStorageSync(key) as CartItem[] | '';
      items = Array.isArray(saved) ? saved : [];
    } catch {
      items = [];
    }
  }
  return items;
}

function persist(): void {
  try {
    wx.setStorageSync(storageKey(), items);
  } catch { /* ignore */ }
}

export function getCartItems(): CartItem[] {
  return [...load()];
}

export function addToCart(item: Omit<CartItem, 'qty'>, qty = 1): CartItem[] {
  const list = load();
  const key = cartItemKey(item);
  const existing = list.find((i) => cartItemKey(i) === key);
  if (existing) existing.qty += qty;
  else list.push({ ...item, qty });
  persist();
  return getCartItems();
}

export function removeFromCart(key: string): CartItem[] {
  items = load().filter((i) => cartItemKey(i) !== key);
  persist();
  return getCartItems();
}

export function setCartQty(key: string, qty: number): CartItem[] {
  if (qty <= 0) return removeFromCart(key);
  const target = load().find((i) => cartItemKey(i) === key);
  if (target) target.qty = qty;
  persist();
  return getCartItems();
}

export function clearCart(): void {
  items = [];
  loadedKey = storageKey();
  try {
    wx.removeStorageSync(loadedKey);
  } catch { /* ignore */ }
}

export function cartTotalCount(): number {
  return load().reduce((sum, i) => sum + i.qty, 0);
}

export function cartTotalAmount(): number {
  return load().reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
}
