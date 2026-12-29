import { describe, expect, test } from 'bun:test'
import { filesOf } from './styles'

const sheet = (name: string) => filesOf(/\.css$/).find(({ file }) => file === `styles/${name}.css`)!.text
const forced = (name: string) => sheet(name).split('@media (forced-colors: active)')[1] ?? ''

describe('rules that only a real browser shows', () => {
  test.each([
    [
      'controls',
      ['.k-segmented-thumb', '.k-switch[data-checked]', '.k-check[data-checked]', '.k-slider-filled'],
    ],
    [
      'header',
      ['.k-nav-link[aria-current]', '.k-turner > .k-turner-thumb', '.k-sheet-nav > a[aria-current]'],
    ],
    ['popups', ['.k-popup-item', '.k-tip']],
  ])('%s keeps its chosen states in forced colours', (name, selectors) => {
    expect(selectors.filter((selector) => !forced(name).includes(selector))).toEqual([])
  })

  test('a command keeps its text at the start inside centred text', () => {
    expect(/\.k-command \{[^}]*text-align: start;/.test(sheet('code'))).toBe(true)
  })

  test('a button wraps in a narrow column, and keeps one line in the header', () => {
    const [shared = ''] = /\.k-button,\s*\.k-round \{[^}]*\}/.exec(sheet('controls')) ?? []
    expect(shared).toContain('max-width: 100%;')
    expect(shared).toContain('min-height: var(--control-md);')
    expect(shared).not.toContain('nowrap')
    expect(/\.k-tools \.k-button \{[^}]*white-space: nowrap;/.test(sheet('header'))).toBe(true)
  })

  test('a swipe that starts on a slider still scrolls the page', () => {
    expect(sheet('controls')).toContain('touch-action: pan-y !important;')
  })

  test('small controls answer in 44 pixels under a finger', () => {
    const [, touch = ''] = sheet('controls').split('@media (pointer: coarse)')
    expect(touch).toContain(':is(.k-round, .k-check, .k-switch, .k-theme)::after')
    expect(touch).toContain('height: 2.75rem;')
  })
})
