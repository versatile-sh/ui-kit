import { afterEach } from 'bun:test'
import { act, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'

const roots: Root[] = []

afterEach(async () => {
  for (const root of roots.splice(0)) await act(async () => root.unmount())
  document.body.replaceChildren()
  document.documentElement.className = ''
  localStorage.clear()
})

/** Lets effects, lazy parts and the timers of the popups finish. */
export const settle = (ms = 20) => act(() => new Promise<void>((done) => setTimeout(done, ms)))

export async function render(node: ReactNode) {
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  roots.push(root)
  await act(async () => root.render(node))
  await settle()
  return host
}

export function get<E extends HTMLElement = HTMLElement>(selector: string, from: ParentNode = document): E {
  const found = from.querySelector<E>(selector)
  if (!found) throw new Error(`nothing matches ${selector}`)
  return found
}

/** Waits for something that its own file brings, for two seconds at most. */
export async function appears(selector: string): Promise<HTMLElement> {
  for (let tries = 0; tries < 80; tries++) {
    const found = document.querySelector<HTMLElement>(`${selector}:not([hidden])`)
    if (found) return found
    await settle(25)
  }
  throw new Error(`${selector} did not appear`)
}

/** Gives a control a value as a person does, so that React hears it. */
export async function write(
  control: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
  value: string,
) {
  await act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(control), 'value')?.set?.call(control, value)
    control.dispatchEvent(new Event('input', { bubbles: true }))
    control.dispatchEvent(new Event('change', { bubbles: true }))
  })
  await settle()
}

export const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)]

export const hasFocus = (node: Element | undefined) => document.activeElement === node

/** The name a screen reader says, for the simple cases of the kit. */
export function nameOf(node: Element): string {
  const by = node.getAttribute('aria-labelledby')
  if (by)
    return by
      .split(' ')
      .map((id) => textOf(document.getElementById(id)))
      .join(' ')
      .trim()
  const label = node.getAttribute('aria-label')
  if (label) return label
  const id = node.getAttribute('id')
  const forIt = id ? document.querySelector(`label[for="${id}"]`) : null
  return textOf(forIt ?? node.closest('label') ?? node)
}

function textOf(node: Element | null): string {
  if (!node) return ''
  const copy = node.cloneNode(true) as Element
  for (const hidden of copy.querySelectorAll('[aria-hidden="true"]')) hidden.remove()
  return (copy.textContent ?? '').trim()
}

export async function click(node: HTMLElement) {
  await act(async () => {
    node.focus()
    node.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, button: 0 }))
    node.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0 }))
    node.dispatchEvent(new MouseEvent('pointerup', { bubbles: true, button: 0 }))
    node.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, button: 0 }))
    node.click()
  })
  await settle()
}

export async function press(key: string, node: Element | null = document.activeElement) {
  await act(async () => {
    node?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
    node?.dispatchEvent(new KeyboardEvent('keyup', { key, bubbles: true, cancelable: true }))
  })
  await settle()
}
