import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'opentype.js'

/** Turns "a versatile compiler" into outlines: every letter but the word versatile, which has its own. */
const [target, ...entries] = process.argv.slice(2)
if (!target || entries.length === 0) {
  console.error('usage: bun bin/phrase.ts <file.ts> en="a versatile compiler" pt="um compilador versatile"')
  process.exit(1)
}

const woff = readFileSync(
  join(import.meta.dir, '../node_modules/@fontsource/noto-sans/files/noto-sans-latin-400-normal.woff'),
)
const font = parse(new Uint8Array(woff).buffer)
const UNIT = 1000 / font.unitsPerEm
const WORD = { width: 5013, gap: 300 }

type Letter = [x: number, shape: string]

function lettersOf(text: string, from: number): { letters: Letter[]; end: number } {
  let x = from
  const letters: Letter[] = []
  const glyphs = font.stringToGlyphs(text)
  glyphs.forEach((glyph, index) => {
    const next = glyphs[index + 1]
    const shape = glyph.getPath(0, 0, 1000).toPathData(0)
    if (shape) letters.push([Math.round(x), shape])
    x += ((glyph.advanceWidth ?? 0) + (next ? font.getKerningValue(glyph, next) : 0)) * UNIT
  })
  return { letters, end: x }
}

function outlineOf(phrase: string) {
  const [before = '', after = ''] = phrase.split('versatile').map((part) => part.trim())
  const first = lettersOf(before, 0)
  const at = Math.round(before ? first.end + WORD.gap : 40)
  const last = after ? lettersOf(after, at + WORD.width + WORD.gap) : { letters: [], end: at + WORD.width }
  return { width: Math.round(last.end - 40), at, before: first.letters, after: last.letters }
}

const outlines = Object.fromEntries(
  entries.map((entry) => {
    const cut = entry.indexOf('=')
    return [entry.slice(0, cut), outlineOf(entry.slice(cut + 1))]
  }),
)

writeFileSync(
  target,
  `/** Made by bin/phrase.ts of the kit, from Noto Sans: ${entries.join(', ')}. */\nexport const PHRASE = ${JSON.stringify(outlines, null, 2)} satisfies Record<string, { width: number; at: number; before: [number, string][]; after: [number, string][] }>\n`,
)
console.log(
  Object.entries(outlines)
    .map(([key, { width }]) => `${key}: ${width}`)
    .join('  '),
)
