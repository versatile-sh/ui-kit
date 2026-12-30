import { mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import { VERSATILE } from '../kit/wordmark'
import { ACCENTS, CARDS, type Card } from '../cards/cards'

const root = join(import.meta.dir, '..')
const out = join(root, 'cards/out')
const asked = process.argv.slice(2)
const unknown = asked.filter((name) => !(name in CARDS))
if (unknown.length > 0) {
  console.error(`no card ${unknown.join(', ')}; the cards are ${Object.keys(CARDS).join(', ')}`)
  process.exit(1)
}

const inline = (path: string, type: string) =>
  `data:${type};base64,${readFileSync(join(root, path)).toString('base64')}`
const face = (name: string, file: string, weight: string) =>
  `@font-face{font-family:'${name}';src:url(${inline(`kit/fonts/${file}.woff2`, 'font/woff2')});font-weight:${weight}}`
const fonts = [
  face('Space Grotesk', 'space-grotesk', '300 700'),
  face('Noto Sans', 'noto-sans-400', '400'),
  face('JetBrains Mono', 'jetbrains-mono', '100 800'),
].join('')

const wordmark = `<svg height="52" viewBox="89 47 430 106">${VERSATILE.map((letter) => `<path d="${letter}"/>`).join('')}</svg><code>.sh</code>`

/** One card as a page of 1200 x 630: the words on the left, the clay scene on its slab on the right. */
function page({ scene, accent, name, host, lines, last, say }: Card) {
  const colour = ACCENTS[accent]
  const longest = Math.max(...[...lines, last].map((line) => line.length))
  const size = Math.min(72, Math.floor(1200 / longest))
  return `<!doctype html><meta charset="utf-8"><style>${fonts}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;position:relative;background:linear-gradient(120deg,#fff,#f8f8f9 45%,${colour.wash});color:#111113;font-family:'Space Grotesk'}
.slab{position:absolute;right:44px;top:44px;width:496px;height:534px;border-radius:120px 36px 120px 36px;background:#f1eadf;border-bottom:10px solid ${colour.stroke};box-shadow:inset 0 5px 5px rgb(255 255 255/.95),inset 14px 14px 30px rgb(255 255 255/.7),inset -14px -14px 34px rgb(92 72 34/.13),0 26px 44px -18px rgb(46 44 24/.3)}
.scene{position:absolute;right:26px;top:32px;width:540px;height:540px;object-fit:contain;filter:drop-shadow(0 20px 18px rgb(46 44 24/.26))}
.words{position:absolute;left:64px;top:60px;bottom:60px;width:570px;display:flex;flex-direction:column;justify-content:space-between}
.name{font-size:38px;font-weight:500;letter-spacing:-.03em;display:flex;align-items:center;gap:14px}
.name i{width:22px;height:22px;border-radius:11px 4px 11px 4px;background:${colour.fill};box-shadow:0 3px 0 ${colour.stroke},inset 0 2px 2px rgb(255 255 255/.75)}
.name code{font:400 27px 'JetBrains Mono';color:#4d6a00;margin-left:-10px;align-self:flex-end}
h1{font-size:${size}px;line-height:1.1;font-weight:300;letter-spacing:-.045em;white-space:nowrap}
h1 span{display:block;width:max-content}
h1 .last{border-bottom:9px solid ${colour.stroke};padding-bottom:6px;font-weight:400}
p{font:400 25px/1.35 'Noto Sans';color:#3f4046}
small{display:block;font-size:21px;color:#575860;margin-top:4px}
</style><div class="slab"></div><img class="scene" src="${inline(`cards/${scene}.webp`, 'image/webp')}"><div class="words"><div class="name">${name === 'versatile' ? wordmark : `<i></i>${name}`}</div><h1>${lines.map((line) => `<span>${line}</span>`).join('')}<span class="last">${last}</span></h1><p>${say}<small>${host}</small></p></div>`
}

/** Makes the headline smaller until its widest line leaves the scene alone. */
const FIT = `(() => {
  const title = document.querySelector('h1')
  const wide = Math.max(...[...title.children].map((line) => line.offsetWidth))
  const size = parseFloat(getComputedStyle(title).fontSize)
  title.style.fontSize = Math.min(size, Math.floor((size * 560) / wide)) + 'px'
})()`

mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ executablePath: process.env['CHROMIUM'] ?? '/usr/bin/chromium' })
try {
  await Promise.all(
    Object.entries(CARDS)
      .filter(([name]) => asked.length === 0 || asked.includes(name))
      .map(async ([name, card]) => {
        const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } })
        await tab.setContent(page(card))
        await tab.evaluate('document.fonts.ready')
        await tab.evaluate(FIT)
        await tab.screenshot({ path: join(out, `${name}.png`) })
        console.log(`cards/out/${name}.png`)
      }),
  )
} finally {
  await browser.close()
}
