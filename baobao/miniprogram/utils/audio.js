// 音频播放封装：基于微信云存储
// 词条里存的是相对文件名（如 zh_transport_Car.mp3），
// 运行时拼上 globalData.cloudBase + '/audio/' 得到完整 HTTPS URL。

function cloudBase() {
  const app = getApp();
  return (app && app.globalData && app.globalData.cloudBase) || '';
}

let ctx = null;
function getCtx() {
  if (!ctx) ctx = wx.createInnerAudioContext();
  return ctx;
}

function fullUrl(file) {
  if (!file) return '';
  if (file.indexOf('http') === 0) return file;
  return cloudBase() + '/audio/' + file;
}

// 播放单个音频
function playFile(file, onEnd) {
  const c = getCtx();
  c.stop();
  c.src = fullUrl(file);
  if (onEnd) c.onEnded = onEnd;
  else c.onEnded = null;
  c.play();
}

// 串播（双语：先中后英）
function playSequence(files) {
  if (!files || !files.length) return;
  const c = getCtx();
  c.stop();
  let i = 0;
  const next = () => {
    if (i >= files.length) {
      c.onEnded = null;
      return;
    }
    c.src = fullUrl(files[i]);
    i++;
    c.play();
  };
  c.onEnded = next;
  next();
}

module.exports = { playFile, playSequence };
