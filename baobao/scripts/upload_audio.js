// 批量上传 audio/ 到微信云开发存储（/audio 目录）
// 前置步骤：
//   1) npm i -g @cloudbase/cli      （或本脚本会自动用 npx 拉取）
//   2) tcb login                    （浏览器扫码登录，仅需一次）
//   3) 微信开发者工具「云开发」控制台获取环境 ID
// 用法：node scripts/upload_audio.js <云开发环境ID> [云存储默认域名]
//   例：node scripts/upload_audio.js my-env-1a2b3c https://my-env-1a2b3c.tcb.qcloud.la
// 说明：上传成功后，脚本会自动把 cloudEnv（及可选的 cloudBase）写回 miniprogram/app.js，
//       免去手动改配置。
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const env = process.argv[2];
const domain = process.argv[3]; // 可选：云存储默认域名
if (!env) {
  console.error('用法: node scripts/upload_audio.js <云开发环境ID> [云存储默认域名]');
  process.exit(1);
}

const root = path.resolve(__dirname, '..');
const audioDir = path.join(root, 'audio');
const appJs = path.join(root, 'miniprogram', 'app.js');

if (!fs.existsSync(audioDir)) {
  console.error('未找到 audio/ 目录，请先运行: pip install edge-tts && python generate_audio.py');
  process.exit(1);
}

const fileCount = fs.readdirSync(audioDir).filter(f => f.endsWith('.mp3')).length;
console.log(`准备上传 ${fileCount} 个 mp3 到云存储 /audio ...`);

// 解析 tcb 可执行文件路径：全局 > 本地 node_modules > npx 临时拉取
function resolveTcb() {
  try { execSync('tcb --version', { stdio: 'ignore', shell: true }); return 'tcb'; } catch (e) {}
  const local = path.join(root, 'node_modules', '.bin', 'tcb');
  if (fs.existsSync(local)) return local;
  return 'npx -y @cloudbase/cli';
}
const tcb = resolveTcb();
console.log('使用 tcb 命令:', tcb);

try {
  execSync(`${tcb} storage upload "${audioDir}" /audio --env ${env}`, { stdio: 'inherit', shell: true });
  console.log('✅ 上传完成');
} catch (e) {
  console.error('❌ 上传失败：请确认已 `tcb login` 且环境 ID 正确');
  process.exit(1);
}

// 自动写回 app.js（cloudEnv 必填；domain 提供时一并写入）
function writeAppJs(envVal, domainVal) {
  let s = fs.readFileSync(appJs, 'utf8');
  s = s.replace(/cloudEnv:\s*'[^']*'/, `cloudEnv: '${envVal}'`);
  if (domainVal) {
    s = s.replace(/cloudBase:\s*'[^']*'/, `cloudBase: '${domainVal}'`);
  }
  fs.writeFileSync(appJs, s, 'utf8');
  console.log(`✅ 已写回 app.js: cloudEnv = ${envVal}${domainVal ? '，cloudBase = ' + domainVal : ''}`);
}
writeAppJs(env, domain);

if (!domain) {
  console.log('\n下一步（二选一补全 cloudBase 域名）：');
  console.log('  A) 云开发控制台 → 存储 → 配置，复制「默认域名」，再运行：');
  console.log(`     node scripts/upload_audio.js ${env} <默认域名>`);
  console.log('  B) 或手动把域名填进 miniprogram/app.js 的 globalData.cloudBase');
}
