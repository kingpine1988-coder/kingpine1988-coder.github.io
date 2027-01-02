const WORDS = require('../../data/words.js');

Page({
  data: {
    cats: WORDS
  },
  pick(e) {
    const id = e.currentTarget.dataset.id;
    // 直接用选中的分类重进首页（替换当前分类页）
    wx.redirectTo({ url: '/pages/index/index?cat=' + id });
  }
});
