const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();
const _ = db.command;

// ⚠️ 替换为你的「学习提醒」一次性订阅模板 ID（与 subscribeDaily 保持一致）
const TEMPLATE_ID = 'TEMPLATE_ID_REPLACE';

// 定时触发器：每天 20:00（见 config.json）。受「一次性订阅」限制，每张授权仅能发 1 条，
// 所以真正的"每天推送"需要用户每天完成学习并重新授权；此处对 7 天有效期内、且今天尚未发送的用户补发提醒。
exports.main = async () => {
  const now = Date.now();
  const startToday = new Date();
  startToday.setHours(0, 0, 0, 0);

  // 取 7 天有效期内、且今天还没发过的用户（v1 单批上限 100，量大会需分页，先够用）
  const res = await db.collection('subscribers')
    .where({
      expireAt: _.gt(now),
      lastSentAt: _.lt(startToday.getTime())
    })
    .limit(100)
    .get();

  let sent = 0, failed = 0;
  for (const u of res.data) {
    try {
      await cloud.openapi.subscribeMessage.send({
        touser: u.openid,
        templateId: TEMPLATE_ID,
        data: {
          thing1: { value: '宝宝识图' },
          thing2: { value: '今天也陪宝宝认一认新事物吧，坚持每天 5 分钟效果更好～' }
        }
      });
      await db.collection('subscribers').doc(u.openid).update({
        data: { lastSentAt: now }
      });
      sent++;
    } catch (e) {
      // 一次性订阅每张授权只能发 1 条；超时/已发会失败，忽略即可，不影响其他用户
      failed++;
    }
  }
  return { total: res.data.length, sent, failed };
};
