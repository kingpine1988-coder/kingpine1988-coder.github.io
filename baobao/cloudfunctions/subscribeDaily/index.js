const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();
const _ = db.command;

// ⚠️ 替换为你申请的「学习提醒」一次性订阅模板 ID（公众平台 → 订阅消息 → 我的模板）
const TEMPLATE_ID = 'TEMPLATE_ID_REPLACE';

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext();
  const now = Date.now();

  if (event.action === 'subscribe') {
    // 记录/更新订阅，7 天有效期
    await db.collection('subscribers').doc(OPENID).set({
      data: {
        openid: OPENID,
        subscribedAt: now,
        expireAt: now + 7 * 24 * 3600 * 1000,
        lastSentAt: 0
      }
    });
    // 立即下发一条确认提醒
    const r = await sendReminder(OPENID, '已为你开启宝宝识图每日学习提醒，今天记得陪宝宝认一轮哦～');
    return { ok: true, send: r };
  }

  return { ok: true };
};

async function sendReminder(openid, content) {
  try {
    await cloud.openapi.subscribeMessage.send({
      touser: openid,
      templateId: TEMPLATE_ID,
      // ↓↓↓ 字段名（thing1/thing2/date1…）以你申请的模板为准，去模板详情复制 ↓↓↓
      data: {
        thing1: { value: '宝宝识图' },
        thing2: { value: content }
      }
    });
    return { sent: true };
  } catch (e) {
    return { sent: false, error: (e && e.errMsg) || String(e) };
  }
}
