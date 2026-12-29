import { describe, expect, test } from 'bun:test'
import { filesOf } from './styles'

const sheets = filesOf(/\.css$/)
const sources = filesOf(/\.tsx?$/)
const css = sheets.map(({ text }) => text).join('\n')
const code = sources.map(({ text }) => text).join('\n')

/** Custom properties that another library sets on the element. */
const FOREIGN =
  /^--(fd-|anchor-width|available-height|transform-origin|segmented-control-|active-tab-|callout-color)/

/** Style classes that no part writes: they are there for the pages of a site. */
const FOR_PAGES = ['k-brand', 'k-code', 'k-doc-clay', 'k-hero-title', 'k-page', 'k-site']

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
