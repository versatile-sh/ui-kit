import { describe, expect, test } from 'bun:test'
import { filesOf } from './styles'

type Rgb = [number, number, number, number]
type Scheme = 'light' | 'dark'

const sheet = (name: string) => filesOf(/\.css$/).find(({ file }) => file === `styles/${name}.css`)!.text

const declarations = (body: string) =>
  Object.fromEntries(
    [...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name!, value!.trim()]),
  )

const blocks = [...sheet('accents').matchAll(/([^{}]+)\{([^}]*)\}/g)].map(([, selector, body]) => ({
  selector: selector!,
  values: declarations(body!),
}))

const ACCENTS = {
  lime: blocks[0]!.values,
  violet: { ...blocks[0]!.values, ...blocks.find(({ selector }) => selector.includes('mitoshi'))!.values },
  pink: { ...blocks[0]!.values, ...blocks.find(({ selector }) => selector.includes('bench'))!.values },
}

/** The two halves of `light-dark(a, b)`, cut at the comma that is not inside a colour function. */
function half(value: string, scheme: Scheme): string {
  const inner = /^light-dark\((.*)\)$/s.exec(value)?.[1]
  if (!inner) return value
  let depth = 0
  for (let at = 0; at < inner.length; at++) {
    if (inner[at] === '(') depth++
    if (inner[at] === ')') depth--
    if (inner[at] === ',' && depth === 0)
      return (scheme === 'light' ? inner.slice(0, at) : inner.slice(at + 1)).trim()
  }
  throw new Error(`cannot read ${value}`)
}

function colour(values: Record<string, string>, name: string, scheme: Scheme): Rgb {
  const value = half(values[name] ?? '', scheme)
  const other = /^var\((--[\w-]+)\)$/.exec(value)?.[1]
  if (other) return colour(values, other, scheme)
  const hex = /^#([\da-f]{6})$/i.exec(value)?.[1]
  if (hex) return [0, 2, 4].map((at) => parseInt(hex.slice(at, at + 2), 16)).concat(1) as Rgb
  const rgb = /^rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)$/.exec(value)
  if (rgb) return rgb.slice(1).map(Number) as Rgb
  throw new Error(`cannot read the colour ${name}: ${value}`)
}

const over = ([r, g, b, a]: Rgb, [br, bg, bb]: Rgb): Rgb => [
  r * a + br * (1 - a),
  g * a + bg * (1 - a),
  b * a + bb * (1 - a),
  1,
]

function light([r, g, b]: Rgb): number {
  const [x, y, z] = [r, g, b].map((part) => {
    const c = part / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * x! + 0.7152 * y! + 0.0722 * z!
}

const ratio = (a: Rgb, b: Rgb) => {
  const [high, low] = [light(a), light(b)].sort((x, y) => y - x)
  return (high! + 0.05) / (low! + 0.05)
}

/** `text on surface`, where a surface that lets light through is laid over the one behind it. */
type Pair = [text: string, surface: string, behind?: string]

const SURFACES = ['--ground', '--card', '--raised', '--sunken']
const TEXT: Pair[] = [
  ...['--fg', '--fg-soft', '--muted', '--accent-ink'].flatMap((text) =>
    SURFACES.map((surface): Pair => [text, surface]),
  ),
  ['--fg', '--wash', '--ground'],
  ['--fg', '--wash', '--raised'],
  ['--fg', '--wash-strong', '--ground'],
  ['--muted', '--wash', '--raised'],
  ['--fg', '--accent-wash'],
  ['--accent-ink', '--accent-wash'],
  ['--on-accent', '--accent'],
  ['--on-accent', '--accent-hover'],
  ['--good-ink', '--good'],
  ['--bad-ink', '--bad'],
  ['--wait-ink', '--wait'],
  ['--bad-ink', '--ground'],
  ['--bad-ink', '--card'],
  ['--card', '--fg'],
  ...['--slab', '--sheet', '--dip'].map((surface): Pair => ['--on-slab', surface]),
  ...['--slab', '--sheet', '--dip'].map((surface): Pair => ['--fg-soft', surface]),
  ...['--slab', '--sheet', '--dip', '--paper', '--paper-low', '--paper-dip'].map((surface): Pair => [
    '--muted',
    surface,
  ]),
  ['--on-block', '--block'],
  ['--on-pigment', '--pigment'],
  ...['--code-name', '--code-word', '--code-text', '--code-quiet'].flatMap((text) =>
    ['--card', '--sunken', '--ground'].map((surface): Pair => [text, surface]),
  ),
]

const EDGES: Pair[] = ['--field-edge', '--ring', '--good-mark', '--bad-mark', '--wait-mark'].flatMap((edge) =>
  SURFACES.map((surface): Pair => [edge, surface]),
)

const tokens = declarations(sheet('tokens'))

const cases = (['light', 'dark'] as const).flatMap((scheme) =>
  Object.entries(ACCENTS).map(([accent, values]) => ({ scheme, accent, values: { ...tokens, ...values } })),
)

describe.each(cases)('$accent $scheme', ({ scheme, values }) => {
  const short = (pairs: Pair[], least: number) =>
    pairs.flatMap(([text, surface, behind]) => {
      const back = behind
        ? over(colour(values, surface, scheme), colour(values, behind, scheme))
        : colour(values, surface, scheme)
      const found = ratio(colour(values, text, scheme), back)
      return found < least ? [`${text} on ${surface}: ${found.toFixed(2)}`] : []
    })

  test('text reads at 4.5 to 1', () => {
    expect(short(TEXT, 4.5)).toEqual([])
  })

  test('the edges of fields, the focus ring and the bars and dots of a result show at 3 to 1', () => {
    expect(short(EDGES, 3)).toEqual([])
  })
})
