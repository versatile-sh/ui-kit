import { describe, expect, test } from 'bun:test'
import { themeScript } from '../kit/theme'
import { filesOf } from './styles'

const sheets = filesOf(/\.css$/)
const sources = filesOf(/\.tsx?$/)
const css = sheets.map(({ text }) => text).join('\n')
const code = sources.map(({ text }) => text).join('\n')

/** Custom properties that another library sets on the element. */
const FOREIGN =
  /^--(fd-|anchor-width|available-height|transform-origin|segmented-control-|active-tab-|callout-color)/

/** Style classes that no part writes: they are there for the pages of a site. */
const FOR_PAGES = [
  'k-bead',
  'k-brand',
  'k-doc-clay',
  'k-groove',
  'k-hero-title',
  'k-link',
  'k-page',
  'k-roll',
  'k-row',
  'k-rows',
  'k-site',
  'k-slab',
  'k-stage',
  'k-tile',
]

/** Classes a part writes only as a handle for a site or another part, with no rule of their own. */
const HANDLES: string[] = []

const found = (text: string, pattern: RegExp) =>
  new Set([...text.matchAll(pattern)].map((match) => match[1]!))

describe('tokens', () => {
  test('every variable a style sheet reads is set somewhere', () => {
    const set = new Set([...found(css, /(--[\w-]+)\s*:/g), ...found(code, /'(--[\w-]+)'/g)])
    const read = [...found(css, /var\((--[\w-]+)/g)]
    expect(read.filter((name) => !set.has(name) && !FOREIGN.test(name)).sort()).toEqual([])
  })
})

/** What stood in the sheet of the marks before this check. Nothing new joins them. */
const OLD = [
  'styles/marks.css: font-size: min(1em, max(1.75rem, (100vw - 2 * var(--side)) / (var(--longest) * 0.51)))',
  'styles/marks.css: border-radius: 0.75rem 0.75rem 0.75rem 0.25rem',
  'styles/marks.css: font: 300 1.25rem / 1.4 var(--face-title)',
]

describe('literals', () => {
  const HOME = /^styles\/(tokens|accents|fonts)\.css$/
  const said = sheets
    .filter(({ file }) => !HOME.test(file))
    .flatMap(({ file, text }) =>
      [...text.matchAll(/(?<=[{;]\s*)([\w-]+)\s*:\s*([^;{}]+)(?=[;}])/g)].map(([, name, value]) => ({
        name: name!,
        value: value!,
        line: `${file}: ${name}: ${value}`,
      })),
    )
  const strange = (names: RegExp, fine: RegExp) =>
    said
      .filter(({ name, value }) => names.test(name) && !fine.test(value))
      .map(({ line }) => line)
      .filter((line) => !OLD.includes(line))

  test('a corner is a token, square, or the corner around it', () => {
    expect(strange(/radius$/, /^(var\(--round-[a-z]+\)|0|inherit)$/)).toEqual([])
  })

  test('a size of type is a token, or follows the text around it', () => {
    expect(strange(/^font-size$/, /^(var\(--size-[a-z\d]+\)|[\d.]+em|inherit)$/)).toEqual([])
    expect(
      strange(/^font$/, /^(\d00 var\(--size-[a-z\d]+\) \/ [\d.]+ var\(--face-[a-z]+\)|inherit)$/),
    ).toEqual([])
  })

  test('a colour stands in the tokens', () => {
    expect(strange(/./, /^(?!.*(#[\da-f]{3,8}\b|\b(rgb|hsl|oklch|oklab|lab|lch|color)a?\()).*$/is)).toEqual(
      [],
    )
  })

  test('the colour of the bar and the ease of the turn follow the tokens', () => {
    const [, light, dark] = /--ground: light-dark\((#\w+), (#\w+)\)/.exec(css)!
    const [, glide] = /--glide: ([^;]+);/.exec(css)!
    expect(themeScript).toContain(`d?"${dark}":"${light}"`)
    expect(code).toContain(`easing: '${glide}'`)
    const colours = found(code, /['"\s(](#[\da-fA-F]{3,8})\b/g)
    expect([...colours].sort()).toEqual(['#00000000', dark!, light!].sort())
  })
})

describe('classes', () => {
  const styled = found(css, /\.(k-[a-z][\w-]*)/g)
  const literals = [...code.matchAll(/(["'`])((?:(?!\1).)*)\1/g)].map((match) => match[2]!).join(' ')
  const written = new Set([...literals.matchAll(/(?<![\w-])k-[a-z][\w-]*/g)].map((match) => match[0]))
  const animations = found(css, /@keyframes (k-[\w-]+)/g)

  test('every class a part writes has a rule', () => {
    const bare = [...written].filter(
      (name) => !styled.has(name) && !animations.has(name) && !HANDLES.includes(name),
    )
    expect(bare.sort()).toEqual([])
  })

  test('every class with a rule is written by a part or listed for pages', () => {
    expect([...styled].filter((name) => !written.has(name)).sort()).toEqual(FOR_PAGES)
  })
})
