# Nova 点餐

> 微信小程序 · 堂食扫码点餐  
> **GitHub：** `nova-customer-miniprogram`  
> **About：** Nova dine-in scan-to-order WeChat mini program (Skyline + TypeScript + TDesign)

坐在桌边扫码即可点餐：选人数 → 按分类点菜 → 选规格 → 购物车 → 提交并支付 → 看订单状态。界面克制、以菜品为主，柿红只标记价格、选中和确认。

| 字段 | 建议填写 |
| --- | --- |
| Repository name | `nova-customer-miniprogram` |
| Description | `Nova 堂食扫码点餐小程序 · Skyline + TypeScript + TDesign` |
| Topics | `wechat-miniprogram` `skyline` `typescript` `tdesign` `ordering` `dine-in` |
| Website | （可选）对接的 Nova POS / 后台地址 |
| License | MIT |

## 功能

- 桌码解析进店；未开台先选人数，已开台 / 已下单直接进菜单
- 左分类 + 右菜品分节滚动，滚动联动分类
- 规格 / 加料、购物车、抛物线加购反馈
- 提交订单与微信支付（openid 静默换取，前端不强制登录）
- 顶部品牌 Banner（后台小程序配置下发）
- 开发版可走 Mock，联调时直连后端

## 技术栈

- 微信小程序 **Skyline** + glass-easel
- TypeScript
- [TDesign 小程序](https://tdesign.tencent.com/miniprogram/overview)
- [Alova](https://alova.js.org/) 请求层（含 Mock 适配器）

设计说明见 [`DESIGN.md`](./DESIGN.md)，产品原则见 [`PRODUCT.md`](./PRODUCT.md)。配色只通过 `styles/palette.wxss` 的 `--nova-*` 变量引用。

## 目录结构

```text
├── api/                 # 与后端契约对齐的接口与类型
├── assets/              # 静态资源（banner、图标等）
├── config/              # 环境与 API 域名
├── core/                # 请求、会话、桌台上下文、购物车
├── pages/               # 启动 / 人数 / 菜单 / 结算 / 订单状态
├── services/            # 点餐门面（页面不直接拼 API）
├── styles/              # palette + TDesign theme
├── utils/
├── app.ts / app.json
├── DESIGN.md
├── PRODUCT.md
└── LICENSE
```

当前顾客端主流程页面：`launch` → `guest-count` → `menu` → `checkout` → `order-status`。登录与订单列表接口在后端 / `api` 层保留，前端默认不展示。

## 快速开始

### 环境要求

- [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)（建议基础库 ≥ 3.0，开启 Skyline）
- Node.js 18+（安装依赖与类型检查）

### 安装

```bash
npm install
# 在微信开发者工具中：工具 → 构建 npm
```

用开发者工具打开本项目根目录，填写你自己的 `appid`（见 `project.config.json`）。

### 本地配置

1. 在 `config/env.ts` 中配置各环境的 API 域名；`BASE_URL` = 域名 + `/nova/pos/v1`。
2. 在微信公众平台配置 request 合法域名。
3. 需要离线演示时，将 `MOCK_ENABLED` 设为 `true`（勿把开启状态提交到正式分支）。

### 类型检查

```bash
npm run typecheck
```

### 调试进店

开发版启动页可输入桌码 `qr_token`。Mock 下 token 含 `opened` / `ordered` 时模拟已开台，会跳过选人数。

## 与后端约定（摘要）

- 金额一律整数「分」；展示层再格式化为元。
- 桌码：`POST /public/tables/resolve`，可返回 `opened`、`guestCount`。
- 菜单：`GET /public/tenants/{tenantId}/stores/{storeId}/menu`
- 小程序配置（Banner）：`GET .../mp-config` → `{ banners: [{ imageUrl }] }`
- 下单 / 支付 / 静默 openid：见 `api/order.ts`、`api/pay.ts`、`api/auth.ts`

路径均相对 `BASE_URL`（已含 API 前缀）。

## 开源协议

本项目以 [MIT License](./LICENSE) 发布。你可以自由使用、修改与分发，需保留版权与许可声明。

第三方依赖（如 TDesign、Alova）遵循其各自许可证。

## 贡献

Issue / PR 欢迎。改 UI 请先读 `DESIGN.md` 与 `PRODUCT.md`，颜色只动 `styles/palette.wxss` 的 token，不要在页面里写死色值。

## 致谢

- [TDesign](https://tdesign.tencent.com/)
- [Alova](https://alova.js.org/)
- 微信小程序 Skyline 文档
