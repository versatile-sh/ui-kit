import { existsSync } from 'node:fs'
import { join } from 'node:path'

type Colour = readonly [number, number, number]

const LIME: Colour = [0.72, 0.89, 0.12]
const VIOLET: Colour = [0.55, 0.33, 0.93]

const sum = (of: readonly number[]) => of.reduce((total, part) => total + part, 0)
const square = sum(LIME.map((part) => part * part))
const light = sum(LIME)
const scale = 1 / (3 * square - light * light)
const [red, green, blue] = LIME.map((part) => ((3 * part - light) * scale).toFixed(4))
const step = VIOLET.map((part, index) => (part - LIME[index]!).toFixed(4))

/** How lime a pixel is, from 0 to 1. Grey, cream, pink and black are 0 and stay as they are. */
const LIMENESS = 'max(0,min(1,((u.g-u.b)/max(u.g,0.01)-0.1)/0.15))'
const RULE = `u+channel(${step.join(',')},0)*(${red}*u.r+${green}*u.g+${blue}*u.b)*${LIMENESS}`

const folder = join(import.meta.dir, '../clay')
const pieces = process.argv.slice(2)
const missing = pieces.filter((piece) => !existsSync(join(folder, `${piece}.webp`)))
if (pieces.length === 0 || missing.length > 0) {
  console.error(
    missing.length > 0 ? `no clay piece ${missing.join(', ')}` : 'usage: bun bin/tint.ts <piece> …',
  )
  process.exit(1)
}

const made = await Promise.all(
  pieces.flatMap((piece) =>
    ['', '-tiny'].map(async (size) => {
      const [from, to] = [`${piece}${size}.webp`, `${piece}-violet${size}.webp`]
      const smaller = ['-quality', '82', '-define', 'webp:method=6', '-define', 'webp:alpha-quality=88']
      const run = Bun.spawn(['magick', join(folder, from), '-fx', RULE, ...smaller, join(folder, to)])
      if ((await run.exited) !== 0) throw new Error(`could not turn ${from} violet`)
      return to
    }),
  ),
)
console.log(made.join('\n'))
