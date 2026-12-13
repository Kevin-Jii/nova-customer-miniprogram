import type { AlovaRequestAdapter, RequestElements } from 'alova';
import type { Method } from 'alova';
import type {
  CreateOrderRequest,
  OrderDTO,
  PublishedMenu,
  TableContextDTO,
  WechatLoginResponse,
  WechatPayParams,
} from '../../api/types';
import { generateRequestId } from './request-id';
import type { WxRequestConfig, WxResponse } from './wx-adapter';

/**
 * Mock 适配器：与 wx-adapter 实现同一 AlovaRequestAdapter 接口，
 * MOCK_ENABLED 时在 client.ts 里替代真实适配器，框架脱离后端即可跑通全流程。
 * 返回的数据结构与 api/types.ts 完全一致，联调时关掉开关即可无痛切换。
 */

const MOCK_MENU: PublishedMenu = {
  store: { id: '1', name: 'Nova 示范店' },
  version: 'mock-v1',
  categories: [
    { id: '11', name: '招牌菜', sort: 1 },
    { id: '12', name: '饮品', sort: 2 },
    { id: '13', name: '套餐', sort: 3 },
  ],
  products: [
    {
      id: '101', name: '招牌烤鱼', categoryId: '11', type: 'single',
      description: '现杀现烤，外焦里嫩',
      skus: [
        { id: '1001', name: '草鱼 * 1', unitName: '草鱼', quantityValue: 1, price: 8800, isDefault: true },
        { id: '1002', name: '鲈鱼 * 1', unitName: '鲈鱼', quantityValue: 1, price: 10800 },
      ],
      specGroups: [
        { id: '21', name: '辣度', required: true, options: [
          { id: '211', name: '不辣' }, { id: '212', name: '微辣' }, { id: '213', name: '中辣' }, { id: '214', name: '特辣' },
        ] },
      ],
      modifierGroups: [
        { id: '31', name: '加料', maxSelect: 3, items: [
          { id: '311', name: '加豆皮', price: 600 }, { id: '312', name: '加宽粉', price: 500 },
        ] },
      ],
    },
    {
      id: '102', name: '蒜蓉小龙虾', categoryId: '11', type: 'single',
      description: '夏季限定',
      skus: [
        { id: '1003', name: '500g * 1', unitName: '500g', quantityValue: 1, price: 6800, isDefault: true },
        { id: '1004', name: '500g * 2', unitName: '500g', quantityValue: 2, price: 12800 },
      ],
      specGroups: [],
      modifierGroups: [],
    },
    {
      id: '103', name: '原浆啤酒', categoryId: '12', type: 'single',
      description: '门店现酿',
      skus: [
        { id: '1005', name: '360g * 1', unitName: '360g', quantityValue: 1, price: 1800, isDefault: true },
        { id: '1006', name: '360g * 2', unitName: '360g', quantityValue: 2, price: 3400 },
      ],
      specGroups: [
        { id: '22', name: '冰量', required: true, options: [
          { id: '221', name: '常温' }, { id: '222', name: '加冰' },
        ] },
      ],
      modifierGroups: [],
    },
    {
      id: '104', name: '柠檬茶', categoryId: '12', type: 'single',
      skus: [
        { id: '1007', name: '杯 * 1', unitName: '杯', quantityValue: 1, price: 1200, isDefault: true },
      ],
      specGroups: [],
      modifierGroups: [
        { id: '32', name: '加料', maxSelect: 2, items: [{ id: '321', name: '加珍珠', price: 300 }] },
      ],
    },
    {
      id: '105', name: '双人畅吃套餐', categoryId: '13', type: 'combo',
      description: '烤鱼 + 啤酒 + 小菜',
      skus: [{ id: '1008', name: '套餐 * 1', unitName: '套餐', quantityValue: 1, price: 12800, isDefault: true }],
      specGroups: [],
      modifierGroups: [],
      comboItems: [
        { productName: '招牌烤鱼', skuName: '草鱼 * 1', qty: 1 },
        { productName: '原浆啤酒', skuName: '360g * 2', qty: 1 },
      ],
    },
  ],
};

const orders = new Map<string, OrderDTO>();
let nextOrderId = 9001;

function envelope<T>(data: T): WxResponse {
  return {
    statusCode: 200,
    data: { code: 0, message: 'ok', data, requestId: generateRequestId() },
    header: {},
  };
}

function notFound(): WxResponse {
  return {
    statusCode: 404,
    data: { code: 10004, message: '资源不存在（mock）', data: null, requestId: generateRequestId() },
    header: {},
  };
}

function route(elements: RequestElements): WxResponse {
  const url = elements.url;
  const type = elements.type.toUpperCase();
  const data = (elements.data ?? {}) as Record<string, unknown>;

  if (url.includes('/public/tables/resolve') && type === 'POST') {
    const qrToken = String(data.qrToken ?? 'mock-token');
    // token 含 opened / ordered 时模拟「已开台或已下单」，跳过选人数
    const opened = /opened|ordered/i.test(qrToken);
    const dto: TableContextDTO = {
      tenantId: '1',
      store: { id: '1', name: 'Nova 示范店' },
      table: { id: '8', name: 'A03' },
      qrToken,
      menuVersion: MOCK_MENU.version,
      opened,
      guestCount: opened ? 4 : undefined,
    };
    return envelope(dto);
  }

  if (/\/public\/tenants\/[^/]+\/stores\/[^/]+\/menu/.test(url) && type === 'GET') {
    return envelope(MOCK_MENU);
  }

  if (/\/public\/tenants\/[^/]+\/stores\/[^/]+\/mp-config/.test(url) && type === 'GET') {
    return envelope({ banners: [{ imageUrl: '/assets/banner/nova.png' }] });
  }

  if (/\/public\/tenants\/[^/]+\/stores\/[^/]+\/orders$/.test(url) && type === 'POST') {
    const req = data as unknown as CreateOrderRequest;
    const menuBySku = new Map<string, { name: string; skuName: string; price: number }>();
    for (const p of MOCK_MENU.products) {
      for (const s of p.skus) menuBySku.set(s.id, { name: p.name, skuName: s.name, price: s.price });
    }
    const items = (req.items ?? []).map((i) => {
      const found = menuBySku.get(i.skuId);
      const unitPrice = found?.price ?? 0;
      return {
        productId: i.productId, skuId: i.skuId,
        name: found?.name ?? '未知商品', skuName: found?.skuName ?? '',
        unitPrice, qty: i.qty, amount: unitPrice * i.qty,
      };
    });
    const total = items.reduce((s, i) => s + i.amount, 0);
    const order: OrderDTO = {
      id: String(nextOrderId++),
      orderNo: `MOCK${Date.now()}`,
      storeId: req.storeId ?? '1',
      tableId: req.tableId,
      status: 'pending_payment',
      items,
      totalAmount: total,
      payableAmount: total,
      guestCount: req.guestCount,
      remark: req.remark,
      createdAt: new Date().toISOString(),
    };
    orders.set(order.id, order);
    return envelope(order);
  }

  const payMatch = url.match(/\/orders\/(\d+)\/payments\/wechat-jsapi/);
  if (payMatch && type === 'POST') {
    const order = orders.get(payMatch[1]);
    if (!order) return notFound();
    order.status = 'paid';
    const params: WechatPayParams = {
      timeStamp: `${Math.floor(Date.now() / 1000)}`,
      nonceStr: 'mocknonce',
      package: `prepay_id=mock_prepay_${order.id}`,
      signType: 'RSA',
      paySign: 'mock-sign',
      mock: true,
    };
    return envelope(params);
  }

  const orderMatch = url.match(/\/public\/tenants\/\d+\/stores\/\d+\/orders\/(\d+)$/);
  if (orderMatch && type === 'GET') {
    const order = orders.get(orderMatch[1]);
    return order ? envelope(order) : notFound();
  }

  if (url.includes('/public/auth/wechat-openid') && type === 'POST') {
    return envelope({ openid: 'mock-openid-0001' });
  }

  if (url.includes('/public/auth/wechat-login') && type === 'POST') {
    const res: WechatLoginResponse = {
      accessToken: 'mock-access-token',
      refreshToken: 'mock-refresh-token',
      expiresIn: 7200,
      user: { id: '1', nickname: '演示顾客', avatarUrl: '' },
    };
    return envelope(res);
  }

  if (url.endsWith('/public/auth/me') && type === 'GET') {
    return envelope({ id: '1', nickname: '演示顾客', avatarUrl: '' });
  }

  return notFound();
}

export const mockAdapter: AlovaRequestAdapter<WxRequestConfig, WxResponse, Record<string, string>> = (
  elements: RequestElements,
  _method: Method<any>,
) => {
  let aborted = false;
  return {
    response: () =>
      new Promise<WxResponse>((resolve, reject) => {
        setTimeout(() => {
          if (aborted) reject(new Error('request:fail abort'));
          else resolve(route(elements));
        }, 300);
      }),
    headers: () => Promise.resolve({}),
    abort: () => {
      aborted = true;
    },
  };
};
