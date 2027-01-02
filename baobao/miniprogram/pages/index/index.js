const audio = require('../../utils/audio.js');
const subscribe = require('../../utils/subscribe.js');
const WORDS = require('../../data/words.js');

Page({
  data: {
    cats: WORDS,
    mode: 'zh',
    currentCat: WORDS[0].id,
    currentIndex: 0,
    item: {},
    total: 0,
    progress: 0,
    playing: false
  },

  onLoad(options) {
    const app = getApp();
    this.setData({ mode: (app.globalData && app.globalData.mode) || 'zh' });
    const cat = (options && options.cat) || this.data.currentCat;
    this.loadCat(cat, 0);
  },

  getCat(id) {
    return WORDS.find(c => c.id === id);
  },

  loadCat(catId, index) {
    const cat = this.getCat(catId);
    if (!cat) return;
    const total = cat.items.length;
    const item = cat.items[index];
    const progress = ((index + 1) / total) * 100;
    this._reminded = false; // 切换分类后允许再次引导订阅
    this.setData({ currentCat: catId, currentIndex: index, item, total, progress });
  },

  switchCat(e) {
    this.loadCat(e.currentTarget.dataset.id, 0);
  },

  setMode(e) {
    const mode = e.currentTarget.dataset.mode;
    const app = getApp();
    if (app.globalData) app.globalData.mode = mode;
    this.setData({ mode });
  },

  prev() {
    if (this.data.currentIndex > 0) {
      this.loadCat(this.data.currentCat, this.data.currentIndex - 1);
    }
  },

  next() {
    const cat = this.getCat(this.data.currentCat);
    const isLast = this.data.currentIndex >= cat.items.length - 1;
    if (!isLast) {
      this.loadCat(this.data.currentCat, this.data.currentIndex + 1);
    } else if (!this._reminded) {
      // 一轮学完 → 反馈 + 引导订阅每日提醒
      this._reminded = true;
      wx.showToast({ title: '本轮学完啦 🎉', icon: 'none' });
      subscribe.requestDailyReminder();
    }
  },

  playCurrent() {
    const { mode, item } = this.data;
    if (!item || !item.audioZh) return;
    this.setData({ playing: true });
    setTimeout(() => this.setData({ playing: false }), 800);

    if (mode === 'zh') {
      audio.playFile(item.audioZh);
    } else if (mode === 'en') {
      audio.playFile(item.audioEn);
    } else {
      audio.playSequence([item.audioZh, item.audioEn]);
    }
  },

  goCategory() {
    wx.navigateTo({ url: '/pages/category/category?cat=' + this.data.currentCat });
  },

  touchStart(e) {
    this._startX = e.touches[0].clientX;
  },
  touchEnd(e) {
    const diff = this._startX - e.changedTouches[0].clientX;
    if (diff > 50) this.next();
    else if (diff < -50) this.prev();
  },

  // 转发给好友/群 —— 增长闭环核心
  onShareAppMessage() {
    const { item } = this.data;
    return {
      title: item ? `我家宝宝刚学会「${item.zh} ${item.en}」🐣 | 宝宝识图早教启蒙` : '宝宝识图 · 0-6岁中英文启蒙认物',
      path: '/pages/index/index'
    };
  },
  // 分享到朋友圈
  onShareTimeline() {
    const { item } = this.data;
    return {
      title: item ? `宝宝识图 · ${item.zh} ${item.en} 早教启蒙` : '宝宝识图 · 0-6岁中英文启蒙认物',
      query: ''
    };
  }
});
