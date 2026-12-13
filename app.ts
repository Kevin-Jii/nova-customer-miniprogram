import { initSession } from './core/session/session';
import { acceptLaunchOptions } from './core/context/table-context';
import type { LaunchOptionsLike } from './core/context/table-context';

interface GlobalData {
  /** 本次启动是否带了新的扫码参数（launch 页据此决定是否重新 resolve） */
  pendingScan: boolean;
}

App<{ globalData: GlobalData }>({
  globalData: { pendingScan: false },

  onLaunch(options) {
    initSession();
    this.globalData.pendingScan = acceptLaunchOptions(options as LaunchOptionsLike);
  },

  onShow(options) {
    // 从扫码再次进入（小程序已在后台）：记录新桌码，launch/menu 页 onShow 时处理
    if (acceptLaunchOptions(options as LaunchOptionsLike)) {
      this.globalData.pendingScan = true;
    }
  },
});
