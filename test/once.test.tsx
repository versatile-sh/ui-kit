import { afterEach, describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { PHRASE } from '../gallery/phrase'
import { Phrase } from '../kit/footer'
import { playOnce } from '../kit/play-once'
import { render } from './dom'

const real = { matchMedia: window.matchMedia, observer: globalThis.IntersectionObserver }
let see: ((seen: boolean) => void) | undefined

function pretend({ reduced }: { reduced: boolean }) {
  Object.defineProperty(globalThis, 'matchMedia', {
    configurable: true,
    writable: true,
    value: () => ({ matches: reduced }),
  })
  Object.defineProperty(globalThis, 'IntersectionObserver', {
    configurable: true,
    writable: true,
    value: class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        see = (isIntersecting) => callback([{ isIntersecting }])
      }
      observe() {}
      disconnect() {
        see = undefined
      }
    },
  })
}

afterEach(() => {
  Object.defineProperty(globalThis, 'matchMedia', {
    configurable: true,
    writable: true,
    value: real.matchMedia,
  })
  Object.defineProperty(globalThis, 'IntersectionObserver', {
    configurable: true,
    writable: true,
    value: real.observer,
  })
  see = undefined
})

describe('playOnce', () => {
  test('arms until the picture is seen, then lets go', () => {
    pretend({ reduced: false })
    const node = document.createElement('div')
    playOnce(node)
    expect(node.dataset['state']).toBe('armed')
    see?.(false)
    expect(node.dataset['state']).toBe('armed')
    see?.(true)
    expect(node.dataset['state']).toBe('seen')
    expect(see).toBeUndefined()
  })

  test('marks nothing with less motion, so the picture stands finished', () => {
    pretend({ reduced: true })
    const node = document.createElement('div')
    expect(playOnce(node)).toBeUndefined()
    expect(node.dataset['state']).toBeUndefined()
  })
})

describe('Phrase', () => {
  test('is finished in the markup a reader without a script gets', () => {
    const html = renderToStaticMarkup(<Phrase outline={PHRASE.vxc} />)
    expect(html).not.toContain('data-state')
    expect(html).toContain('aria-hidden="true"')
  })

  test('is marked nowhere with less motion', async () => {
    pretend({ reduced: true })
    const host = await render(<Phrase outline={PHRASE.vxc} />)
    expect(host.querySelector('[data-state]')).toBeNull()
  })
})
