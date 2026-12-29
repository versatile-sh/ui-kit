import { expect, test } from 'bun:test'
import { act } from 'react'
import { createRoutesStub } from 'react-router'
import { RouteLink } from '../kit/router/route-link'
import { get, render } from './dom'

const Stub = createRoutesStub([
  { path: '/', Component: () => <RouteLink to="/next">Next</RouteLink> },
  { path: '/next', Component: () => null },
])

test('a link stays the same element when a reader reaches for it, so nothing inside starts again', async () => {
  await render(<Stub />)
  const link = get('a')
  link.dataset['state'] = 'seen'
  for (const event of [
    new PointerEvent('pointerover', { bubbles: true }),
    new TouchEvent('touchstart', { bubbles: true }),
  ])
    await act(async () => void link.dispatchEvent(event))
  await act(async () => link.focus())
  expect(get('a')).toBe(link)
  expect(link.dataset['state']).toBe('seen')
})
