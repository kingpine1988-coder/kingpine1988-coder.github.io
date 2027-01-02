// utils/subscribe.js
// 「每日学习提醒」订阅授权封装
//
// 微信订阅消息关键限制（务必了解）：
//  - 一次性订阅：用户授权 1 次，开发者可在授权后 7 天内向该用户发送 1 条消息。
//  - 因此无法做到「每天自动推送」。标准做法：用户每完成一轮学习时引导授权，
//    授权成功后由云函数立即下发一条提醒；7 天内再次完成并授权可再发一条。
//  - 若需要真正的「每日自动推送」，需申请「长期订阅消息」资质（仅政务/医疗/交通等类目开放，教育类一般拿不到）。
const app = getApp();

function requestDailyReminder() {
  const tmplId = (app.globalData && app.globalData.subscribeTemplateId) || '';
  if (!tmplId) {
    console.warn('[subscribe] 未配置 subscribeTemplateId，跳过订阅请求');
    return Promise.resolve({ skipped: true });
  }
  return new Promise((resolve) => {
    wx.requestSubscribeMessage({
      tmplIds: [tmplId],
      success: (res) => {
        const status = res[tmplId];
        if (status === 'accept') {
          // 用户同意 → 通知云函数记录订阅并下发确认消息
          wx.cloud.callFunction({
            name: 'subscribeDaily',
            data: { action: 'subscribe' }
          }).then((r) => resolve({ accepted: true, result: r.result }))
            .catch((e) => resolve({ accepted: true, error: e }));
        } else if (status === 'ban') {
          // 被后台封禁，不再提示
          resolve({ accepted: false, status: 'ban' });
        } else {
          // reject / 用户拒绝
          resolve({ accepted: false, status: status || 'reject' });
        }
      },
      fail: () => resolve({ accepted: false, status: 'fail' })
    });
  });
}

module.exports = { requestDailyReminder };
