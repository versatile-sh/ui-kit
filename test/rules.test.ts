import { describe, expect, test } from 'bun:test'
import { VERSATILE } from '../kit/wordmark'
import { filesOf, selectorsOf } from './styles'

const sheet = (name: string) => filesOf(/\.css$/).find(({ file }) => file === `styles/${name}.css`)!.text
const docs = filesOf(/\.css$/).find(({ file }) => file === 'docs/docs.css')!.text
const forced = (name: string) => sheet(name).split('@media (forced-colors: active)')[1] ?? ''

describe('rules that only a real browser shows', () => {
  test.each([
    ['controls', ['.k-segmented::before', ':is(.k-switch, .k-check):checked', '--chosen: Highlight;']],
    [
      'header',
      ['.k-nav-link[aria-current]', '.k-turner > .k-turner-thumb', '.k-sheet-nav > a[aria-current]'],
    ],
    ['popups', ['.k-popup-item', '.k-tip']],
    ['slider', ['.k-slider-control']],
  ])('%s keeps its chosen states in forced colours', (name, selectors) => {
    expect(selectors.filter((selector) => !forced(name).includes(selector))).toEqual([])
  })

  test('a command and a window keep their text at the start inside centred text', () => {
    expect(/\.k-command \{[^}]*text-align: start;/.test(sheet('code'))).toBe(true)
    expect(/\.k-dialog,\s*\.k-sheet \{[^}]*text-align: start;/.test(sheet('popups'))).toBe(true)
  })

  test('a button wraps in a narrow column, and keeps one line in the header', () => {
    const [shared = ''] = /\.k-button,\s*\.k-round \{[^}]*\}/.exec(sheet('controls')) ?? []
    expect(shared).toContain('max-width: 100%;')
    expect(shared).toContain('min-height: var(--control-md);')
    expect(shared).not.toContain('nowrap')
    expect(/\.k-tools \.k-button \{[^}]*white-space: nowrap;/.test(sheet('header'))).toBe(true)
  })

  test('a button that moves keeps the area a pointer hits where it was', () => {
    const controls = sheet('controls')
    const [, pressed] = /:active \{\s*scale: ([\d.]+);/.exec(controls) ?? []
    const [, wide, low] = /:active \{\s*scale: ([\d.]+) ([\d.]+);/.exec(sheet('matter')) ?? []
    expect(sheet('matter')).toContain(`:active::after {\n  scale: calc(1 / ${wide}) calc(1 / ${low});`)
    expect(controls).toContain(`:active::after {\n  scale: calc(1 / ${pressed});`)
    expect(controls).toContain('  translate: 0 var(--sunk);')
    expect(controls).toContain('::after {\n  translate: 0 calc(-1 * var(--sunk));')
    expect(controls).toContain('inset: -1px -1px calc(-1px - var(--lift, 0px));')
  })

  test('a look for hover stands only where something can hover, and a tap leaves no flash', () => {
    const loose = filesOf(/\.css$/).flatMap(({ file, text }) =>
      selectorsOf(text)
        .filter(
          ({ selector, under }) => selector.includes(':hover') && !under.includes('@media (hover: hover)'),
        )
        .map(({ selector }) => `${file}: ${selector}`),
    )
    expect(loose).toEqual(['styles/base.css: ::-webkit-scrollbar-thumb:hover'])
    expect(sheet('base')).toContain('-webkit-tap-highlight-color: transparent;')
  })

  test('an effect says by its name what outside React it follows', () => {
    const unnamed = filesOf(/\.tsx?$/).flatMap(({ file, text }) =>
      [...text.matchAll(/\buse(?:Layout|Insertion)?Effect\((?!\s*function \w+)/g)].map(() => file),
    )
    expect(unnamed).toEqual([])
  })

  test('a swipe that starts on a slider still scrolls the page', () => {
    expect(sheet('slider')).toContain('touch-action: pan-y;')
  })

  test('a chosen segment shows its colour where the thumb cannot follow it', () => {
    const [before = '', after = ''] = sheet('controls').split('@supports (anchor-name: --k-chosen)')
    expect(before).toContain('background: var(--chosen);')
    expect(after).toContain('position-anchor: --k-chosen;')
  })

  test('small controls answer in 44 pixels under a finger', () => {
    const [, touch = ''] = sheet('controls').split('@media (pointer: coarse)')
    expect(touch).toContain(':is(.k-round, .k-check, .k-switch, .k-theme)::after')
    expect(touch).toContain('height: 2.75rem;')
  })

  test('the docs keep the place of the list of contents before it arrives', () => {
    const [, wide = ''] =
      /@media \(width >= 80rem\) \{\s*#nd-notebook-layout:not\(([^{]*)\) \{\s*--fd-toc-width: 268px;/.exec(
        docs,
      ) ?? []
    expect(wide).toContain('.no-contents')
    expect(wide).toContain(":has(#nd-page[data-full='true'])")
  })

  test('a list of tasks shows its boxes and no bullets', () => {
    expect(/\.contains-task-list \{[^}]*list-style: none;/.test(docs)).toBe(true)
  })

  test('the word versatile stands on the line of the text beside it', () => {
    const foot = Number(/^M[\d.]+ ([\d.]+)/.exec(VERSATILE[2]!)![1])
    const under = (155 - foot) / 110
    const [, used] = /vertical-align: calc\(var\(--tall\) \* -([\d.]+)\)/.exec(sheet('marks')) ?? []
    expect(Number(used)).toBeCloseTo(under, 3)
    expect(sheet('marks').match(/vertical-align/g)).toHaveLength(1)
  })

  test('nothing moves in steps, which reads as a slow computer', () => {
    const stepped = /steps\(|step-(start|end)/
    expect(
      filesOf(/\.css$/)
        .filter(({ text }) => stepped.test(text))
        .map(({ file }) => file),
    ).toEqual([])
  })

  test('the docs keep one link that skips to the content', () => {
    expect(/> \.sr-only\[href='#nd-page'\] \{\s*display: none;/.test(docs)).toBe(true)
  })
})
