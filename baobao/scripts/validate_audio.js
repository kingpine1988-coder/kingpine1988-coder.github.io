// 干跑校验：确认 audio/ 下的 mp3 与 data/words.js 引用的文件名完全一致
// 这样在拿到云环境 ID 后，上传一定能一次成功。不需要任何网络/登录。
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const audioDir = path.join(root, 'audio');
const words = require(path.join(root, 'miniprogram', 'data', 'words.js'));

// 1. 收集 words.js 期望的音频文件名
const expected = new Set();
const missing = new Set();           // words 引用了、但本地缺的文件
for (const cat of words) {
  for (const it of cat.items) {
    if (it.audioZh) expected.add(it.audioZh);
    if (it.audioEn) expected.add(it.audioEn);
  }
}

// 2. 扫描本地 audio/ 实际文件
const actual = new Set();
if (fs.existsSync(audioDir)) {
  for (const f of fs.readdirSync(audioDir)) {
    if (f.endsWith('.mp3')) actual.add(f);
  }
}

// 3. 比对
for (const f of expected) {
  if (!actual.has(f)) missing.add(f);
}
const orphan = [...actual].filter(f => !expected.has(f));

// 4. 输出报告
console.log('=== 音频文件干跑校验 ===');
console.log('words.js 期望音频数 :', expected.size);
console.log('audio/ 实际 mp3 数  :', actual.size);
console.log('缺失(期望但无文件)  :', missing.size);
console.log('孤儿(多余未引用文件):', orphan.length);

if (missing.size > 0) {
  console.log('\n⚠️ 缺失文件示例:');
  [...missing].slice(0, 10).forEach(f => console.log('   -', f));
}
if (orphan.length > 0) {
  console.log('\nℹ️  未引用文件示例:');
  orphan.slice(0, 10).forEach(f => console.log('   +', f));
}

// 5. 示例云存储路径（上传后 app 实际请求的 URL 形式）
const sample = [...expected].slice(0, 3);
console.log('\n上传成功后，app 将按如下规则拼 URL（需拼接 cloudBase 域名）:');
sample.forEach(f => console.log('   ' + f + '  ->  <cloudBase>/audio/' + f));

const ok = missing.size === 0;
console.log('\n结论:', ok ? '✅ 全部对得上，上传可一次成功' : '❌ 有缺失，请先补全音频');
process.exit(ok ? 0 : 1);
