App({
  globalData: {
    mode: 'zh',            // zh | en | both
    cloudBase: '',         // 云存储 base URL，上传音频后填写，例如 https://xxx.tcb.qcloud.la
    cloudEnv: '',          // 云开发环境 ID，在微信开发者工具「云开发」控制台获取
    subscribeTemplateId: '' // 订阅消息模板 ID：公众平台→订阅消息→申请「学习提醒」类一次性模板后填入
  },
  onLaunch() {
    if (!wx.cloud) {
      console.error('当前基础库不支持云开发，请使用 2.2.3 以上版本');
    } else if (this.globalData.cloudEnv) {
      wx.cloud.init({ env: this.globalData.cloudEnv, traceUser: true });
    } else {
      console.warn('未配置 cloudEnv，云能力不可用；音频需先设置 globalData.cloudBase');
    }
  }
});
