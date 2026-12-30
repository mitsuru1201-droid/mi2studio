/**
 * 各ページの銀の画像を src/lib/silver.ts の式から書き出す。
 *   node tools/silver.mjs [出力先] [名前…]   （Playwright と esbuild が要る）
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
const need = createRequire(process.env.TOOLS_FROM ?? import.meta.url)
const { chromium } = need('playwright')
const { buildSync } = need('esbuild')

const root = resolve(import.meta.dirname, '..')
const [out = `${root}/src/assets/img`, ...only] = process.argv.slice(2)
const W = 2200, H = 1650
const SHOTS = {
  // トップ：動く背景の最初の1枚
  hero: [2400, 1350, { hero: 1 }],
  'hero-m': [1170, 2532, { hero: 1 }],
  // 二つの流れが出会う
  meet: [W, H, { t: 5, flow: 1.9, view: [0.75, 1.1, 2.4, 0.42], heat: 0.35 }],
  // 認知：一点から外へ広がる
  awareness: [W, H, { t: 9, flow: 6.2, view: [0.35, 1.15, 0.3, -0.95], heat: 0.3 }],
  // 共感：波紋
  resonance: [W, H, { t: 3, flow: 3.1, view: [0, 1, 0, 0], ring: 1, heat: 0.25 }],
  // 販売：まっすぐ立ち上がる
  sales: [W, H, { t: 20, flow: 8.4, view: [1.35, 1.25, 0.5, 0], heat: 0.3 }],
  // 人材の共有：何本もの流れが束になる
  talent: [W, H, { t: 31, flow: 12.7, view: [0.12, 1.5, 3.4, 0], heat: 0.2 }],
  // ファッション：布のような大きな揺れ
  fashion: [W, H, { t: 44, flow: 17.3, view: [1.05, 0.62, 4.2, 0.2], heat: 0.3 }],
  // 問い合わせ、本人の写真の仮
  contact: [W, H, { t: 52, flow: 21.6, view: [0.95, 0.9, 1.6, 0.3], heat: 0.05 }],
  blank: [W, H, { t: 60, flow: 26.1, view: [0.6, 0.8, 1.2, 0], heat: -0.15 }],
}

const js = buildSync({ entryPoints: [`${root}/src/lib/silver.ts`], bundle: true, write: false, format: 'iife', globalName: 'S' }).outputFiles[0].text
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] })
mkdirSync(out, { recursive: true })
await Promise.all(Object.entries(SHOTS).filter(([n]) => !only.length || only.includes(n)).map(async ([name, [w, h, o]]) => {
  const page = await browser.newPage()
  await page.addScriptTag({ content: js })
  const url = await page.evaluate(([w, h, o]) => {
    const c = Object.assign(document.createElement('canvas'), { width: w, height: h })
    const s = S.createSilver(c.getContext('webgl', { preserveDrawingBuffer: true, alpha: false }))
    const wide = w > h
    // トップのロゴの位置（Hero.tsx と同じ割合）を暗く沈めておく
    const hero = { ...S.START, heat: 0, head: 1, foot: 1, calm: wide ? [w / 2, h * 0.485, w * 0.37, h * 0.19] : [w / 2, h * 0.46, w * 0.45, h * 0.058] }
    s.draw({ dpr: 1.5, heat: 0, ...(o.hero ? hero : o) })
    return c.toDataURL('image/jpeg', 0.86)
  }, [w, h, o])
  writeFileSync(`${out}/${name}.jpg`, Buffer.from(url.split(',')[1], 'base64'))
  await page.close()
}))
await browser.close()
