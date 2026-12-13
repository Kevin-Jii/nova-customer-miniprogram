/**
 * 环境配置。
 * - baseURL 按小程序版本（develop/trial/release）切换，值 = 服务地址 + API_PREFIX，
 *   alova 实例直接用 BASE_URL，api 层只写相对路径（如 /public/...），避免前缀拼接混乱。
 * - trial 已指向正式部署域名 tower.usove.online（api-server 部署在该域名下）；
 *   release 的 api.example.com 仍是占位，上线前替换（并在微信公众平台配置 request 合法域名）。
 */
export const API_PREFIX = '/nova/pos/v1';
export const REQUEST_TIMEOUT = 15000; // 与服务端单请求 deadline 15s 对齐

type EnvVersion = 'develop' | 'trial' | 'release';

function detectEnvVersion(): EnvVersion {
  try {
    const v = wx.getAccountInfoSync().miniProgram.envVersion;
    return (v === 'trial' || v === 'release' ? v : 'develop') as EnvVersion;
  } catch {
    return 'develop';
  }
}

export const ENV_VERSION: EnvVersion = detectEnvVersion();

const API_ORIGIN: Record<EnvVersion, string> = {
  develop: 'https://tower.usove.online',
  trial: 'https://tower.usove.online', // 体验版 API 域名（api-server 部署于此域名 /nova/pos/v1 下）
  release: 'https://tower.usove.online', // TODO: 替换为正式 API 域名
};

/** alova baseURL（已含 /nova/pos/v1 前缀） */
export const BASE_URL = API_ORIGIN[ENV_VERSION] + API_PREFIX;

/**
 * Mock 开关：已关闭，全环境走真实后端接口（develop 直连本机 api-server）。
 * mock-adapter 仅保留作离线调试，确需启用时把这里改回 true，不要提交开启状态。
 */
export const MOCK_ENABLED = false;
