import { Window } from 'happy-dom'

const window = new Window({ url: 'http://localhost/', width: 1440, height: 900 })
const own = new Set(Object.getOwnPropertyNames(globalThis))

for (const key of Object.getOwnPropertyNames(window)) {
  if (own.has(key)) continue
  Object.defineProperty(globalThis, key, {
    configurable: true,
    get: () => window[key as keyof Window],
    set: (value) => {
      Object.defineProperty(globalThis, key, { configurable: true, writable: true, value })
    },
  })
}
for (const key of ['Event', 'CustomEvent', 'EventTarget', 'KeyboardEvent', 'MouseEvent'] as const)
  Object.defineProperty(globalThis, key, { configurable: true, writable: true, value: window[key] })
Object.assign(globalThis, { window, happyDOM: window.happyDOM, IS_REACT_ACT_ENVIRONMENT: true })
