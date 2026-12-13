/**
 * 与 Nova POS 后端对齐的数据类型。
 * 约定：金额一律整数「分」；SKU 名按「单位 * 数量」拼（如 360g * 1、500ml * 12）；
 * 套餐（combo）是独立商品类型、单独套餐价，组成项只做展示。
 */

/** 后端统一响应信封（GoFrame）：成功 code=0，data 为业务数据 */
export interface ApiResponse<T> {
  code: number;
  message: string;
  analysis?: string;
  module?: string;
  reason?: string;
  data: T | null;
  requestId: string;
}

export interface StoreBrief {
  id: string;
  name: string;
}

export interface TableBrief {
  id: string;
  name: string;
}

/** 桌码 resolve 的返回：扫码上下文的服务端权威版本（含公开路径必带的 tenantId） */
export interface TableContextDTO {
  tenantId?: string;
  store: StoreBrief;
  table?: TableBrief;
  qrToken: string;
  /** 当前已发布菜单版本，作菜单缓存 tag */
  menuVersion: string;
  /**
   * 该桌是否已开台（前台开台 / 本桌已有进行中订单）。
   * true：跳过选人数，直接进菜单；false/缺省：先选人数。
   */
  opened?: boolean;
  /** 已开台时的用餐人数（有则写入本机会话） */
  guestCount?: number;
}

export interface MenuCategory {
  id: string;
  name: string;
  sort: number;
}

export interface Sku {
  id: string;
  /** 规格名：「单位 * 数量」，皆无时为「默认规格」 */
  name: string;
  unitName?: string;
  quantityValue?: number;
  /** 售价（分） */
  price: number;
  originalPrice?: number;
  stock?: number;
  isDefault?: boolean;
}

export interface SpecOption {
  id: string;
  name: string;
  priceDelta?: number;
}

export interface SpecGroup {
  id: string;
  name: string;
  required: boolean;
  options: SpecOption[];
}

export interface ModifierItem {
  id: string;
  name: string;
  /** 加料价（分） */
  price: number;
}

export interface ModifierGroup {
  id: string;
  name: string;
  maxSelect?: number;
  items: ModifierItem[];
}

export interface ComboItem {
  productName: string;
  skuName: string;
  qty: number;
}

export interface Product {
  id: string;
  name: string;
  categoryId: string;
  imageUrl?: string;
  description?: string;
  type: 'single' | 'combo';
  skus: Sku[];
  specGroups: SpecGroup[];
  modifierGroups: ModifierGroup[];
  /** 仅 combo：组成展示；套餐价取默认 SKU 的 price */
  comboItems?: ComboItem[];
  soldOut?: boolean;
}

export interface PublishedMenu {
  store: StoreBrief;
  version: string;
  categories: MenuCategory[];
  products: Product[];
}

export interface CreateOrderItem {
  productId: string;
  skuId: string;
  qty: number;
  specOptionIds?: string[];
  modifierItemIds?: string[];
}

export interface CreateOrderRequest {
  tenantId?: string;
  storeId: string;
  tableId?: string;
  qrToken?: string;
  guestCount?: number;
  remark?: string;
  /** 提交并支付：支付成功后才打印菜品单，取消支付不打 */
  payNow?: boolean;
  items: CreateOrderItem[];
}

export type OrderStatus =
  | 'pending_payment'
  | 'paid'
  | 'preparing'
  | 'served'
  | 'completed'
  | 'cancelled';

export interface OrderItemDTO {
  productId: string;
  skuId: string;
  name: string;
  skuName: string;
  unitPrice: number;
  qty: number;
  amount: number;
  specText?: string;
}

export interface OrderDTO {
  id: string;
  orderNo: string;
  storeId: string;
  tableId?: string;
  status: OrderStatus;
  items: OrderItemDTO[];
  /** 商品总额（分） */
  totalAmount: number;
  /** 应付（分） */
  payableAmount: number;
  guestCount?: number;
  remark?: string;
  createdAt: string;
}

/** wx.requestPayment 所需参数（后端下单后调支付接口返回） */
export interface WechatPayParams {
  timeStamp: string;
  nonceStr: string;
  package: string;
  signType: 'RSA' | 'MD5';
  paySign: string;
  /** 仅 mock 模式返回，真实环境无此字段 */
  mock?: boolean;
}

/** 后台「小程序配置」下发的点餐页品牌图 */
export interface MpBanner {
  imageUrl: string;
}

export interface StoreMpConfig {
  banners: MpBanner[];
}

export interface UserProfile {
  id: string;
  nickname: string;
  avatarUrl?: string;
}

export interface WechatOpenidResponse {
  openid: string;
}

export interface WechatLoginRequest {
  code: string;
}

export interface WechatLoginResponse {
  accessToken: string;
  refreshToken?: string;
  /** 秒 */
  expiresIn?: number;
  user: UserProfile;
}
