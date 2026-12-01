/**
 * 全局配置
 *
 * CLOUD_ENV：微信云开发环境 ID。留空时小程序自动进入「本地演示模式」，
 *            用 utils/mock.js 的假数据跑通全部页面，不需要云环境。
 *            上线前把环境 ID 填进来（形如 xinhuo-3g1a2b3c4d5e6f），
 *            并在微信开发者工具里右键 cloudfunctions 上传部署。
 */
const CLOUD_ENV = 'reading-club-d3gpx2etbd9aca525'

module.exports = {
  CLOUD_ENV,
  APP_NAME: '薪火书阁',
  VERSION: '0.1.0',
  // 阅读计时心跳间隔（毫秒）
  HEARTBEAT: 30000,
  // 单日阅读时长上限（秒），超过不再计分（防挂机）
  DAILY_SECONDS_CAP: 4 * 60 * 60
}
