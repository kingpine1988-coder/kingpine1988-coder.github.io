// 从 宝宝识图.html 提取 DATA，生成 miniprogram/data/words.js
// 关键：音频文件名以「磁盘 audio/ 实际文件」为准（大小写不敏感反查），
//      避免 Windows 不区分大小写、而微信云存储(Linux)区分大小写导致的 404。
// 用法: node scripts/build_words.js
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const htmlPath = path.join(root, '宝宝识图.html');
const outPath = path.join(root, 'miniprogram', 'data', 'words.js');
const audioDir = path.join(root, 'audio');

const html = fs.readFileSync(htmlPath, 'utf8');

// 提取 const DATA = [ ... ];
const start = html.indexOf('const DATA = ');
if (start < 0) throw new Error('未找到 const DATA');
const end = html.indexOf('\n];', start);
if (end < 0) throw new Error('未找到 DATA 结束 ]');
const arrText = html.slice(start + 'const DATA = '.length, end + 2); // 含 ]

const DATA = (new Function('return ' + arrText))();

// 磁盘实际文件名（大小写不敏感索引）
const diskMap = new Map();
if (fs.existsSync(audioDir)) {
  for (const f of fs.readdirSync(audioDir)) {
    if (f.endsWith('.mp3')) diskMap.set(f.toLowerCase(), f);
  }
}

function audioId(catId, en) {
  return catId + '_' + en.replace(/[^A-Za-z0-9]+/g, '_').replace(/_+$/, '');
}
// 用逻辑名去磁盘反查真实文件名（含大小写），查不到则回退逻辑名
function resolveFile(prefix, id) {
  const logical = (prefix + '_' + id + '.mp3').toLowerCase();
  return diskMap.get(logical) || (prefix + '_' + id + '.mp3');
}

let count = 0, fixed = 0;
DATA.forEach(cat => {
  cat.items.forEach(it => {
    const id = audioId(cat.id, it.en);
    const zh = resolveFile('zh', id);
    const en = resolveFile('en', id);
    if (zh !== 'zh_' + id + '.mp3') fixed++;
    if (en !== 'en_' + id + '.mp3') fixed++;
    it.audioZh = zh;
    it.audioEn = en;
    count++;
  });
});

const header = '// 由 scripts/build_words.js 从 宝宝识图.html 自动生成，请勿手改\n';
const out = header + 'module.exports = ' + JSON.stringify(DATA, null, 2) + ';\n';

fs.writeFileSync(outPath, out, 'utf8');
console.log(`已生成 ${outPath}`);
console.log(`分类数: ${DATA.length}，词条数: ${count}`);
if (fixed > 0) console.log(`⚠️ 已按磁盘文件修正 ${fixed} 处大小写不一致（避免云存储 404）`);
console.log('示例音频文件名:', DATA[0].items[0].audioZh, '/', DATA[0].items[0].audioEn);
