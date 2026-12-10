// QC: 字幕＝台本の一致、数字・表現ルールの機械チェック。 node scripts/qc-text.mjs
import fs from 'node:fs';
const src = fs.readFileSync('src/captions.ts', 'utf8');
const grab = (name) => {
  const m = src.match(new RegExp(`export const ${name}[^=]*=\\s*([\\s\\S]*?\\n});`));
  return Function(`return (${m[1]})`)();
};
const CUES = grab('CUES'), SCRIPT = grab('SCRIPT');
let ok = true;
for (const k of Object.keys(SCRIPT)) {
  const joined = CUES[k].map((c) => c.text).join('');
  const same = joined === SCRIPT[k];
  ok &&= same;
  console.log(`字幕=台本 ${k}: ${same ? 'OK' : 'NG\n  ' + joined + '\n  ' + SCRIPT[k]}`);
}
// 画面に出る文字列（src 全体）から数字を拾う
const files = ['src/config.ts', 'src/Main.tsx', 'src/Thumb.tsx', ...fs.readdirSync('src/sections').map((f) => 'src/sections/' + f)];
const all = files.map((f) => fs.readFileSync(f, 'utf8').replace(/\/\/.*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '')).join('\n') + JSON.stringify(SCRIPT);
const allowed = ['10,624,646', '1,000万', '312万', '3,761', '3,125,004', '90日', '90日間', '12話', '36', '万円', '2026年12月6日'];
const strings = [...all.matchAll(/(['"`])((?:(?!\1).)*?[0-9０-９](?:(?!\1).)*?)\1/g)].map((m) => m[2]).filter((s) => /[ぁ-んァ-ン一-龥]/.test(s) || /[0-9],[0-9]/.test(s));
console.log('\n画面文字列のうち数字を含むもの:');
for (const s of [...new Set(strings)]) console.log('  ', s);
const banned = ['必ず', '絶対', '増えます', '集まります', '業界最安', '最安', 'No.1', 'ナンバーワン', '日本一', '最高'];
const hits = banned.filter((b) => all.includes(b));
console.log('\n禁止表現:', hits.length ? 'NG ' + hits.join(',') : 'なし');
ok &&= hits.length === 0;
process.exit(ok ? 0 : 1);
