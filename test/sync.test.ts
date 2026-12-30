import { afterAll, describe, expect, test } from 'bun:test'
import {
  appendFileSync,
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const root = join(import.meta.dir, '..')
const sites: string[] = []
afterAll(() => sites.forEach((site) => rmSync(site, { recursive: true, force: true })))

function siteWith(kit: object) {
  const site = mkdtempSync(join(tmpdir(), 'kit-site-'))
  sites.push(site)
  writeFileSync(join(site, 'kit.config.json'), JSON.stringify(kit))
  return site
}

const run = (command: string[]) => Bun.spawnSync([process.execPath, ...command], { cwd: root })
const sync = (site: string) => run(['bin/sync.ts', site])
const verify = (site: string) => run([join(site, 'kit/verify.mjs')])
const has = (site: string, file: string) => existsSync(join(site, 'kit', file))
const read = (site: string, file: string) => readFileSync(join(site, 'kit', file), 'utf8')

describe('bin/sync.ts', () => {
  test('copies the kit with only the wanted icons and clay', () => {
    const site = siteWith({ to: 'kit', bundler: 'vite', clay: ['gauge', 'rolling-pin'], icons: ['gear'] })
    expect(sync(site).exitCode).toBe(0)
    expect(has(site, 'button.tsx')).toBe(true)
    expect(has(site, 'docs/search.tsx')).toBe(false)
    expect(read(site, 'drawings.ts')).toContain("'gear':")
    expect(read(site, 'drawings.ts')).not.toContain("'flask':")
    expect([has(site, 'clay/gauge.webp'), has(site, 'clay/gauge-half.webp')]).toEqual([true, true])
    expect(has(site, 'clay/ball.webp')).toBe(false)
    expect(read(site, 'clay-pieces.ts')).toContain(
      'rollingPin: { src: rollingPin, half: rollingPinHalf, width:',
    )
    expect(verify(site).exitCode).toBe(0)
  })

  test('gives a Next site the source of each picture', () => {
    const site = siteWith({ to: 'kit', bundler: 'next', docs: true, clay: ['gauge'] })
    expect(sync(site).exitCode).toBe(0)
    expect(read(site, 'clay-pieces.ts')).toContain('src: gauge.src, half: gaugeHalf.src')
    expect(has(site, 'docs/search.tsx')).toBe(true)
  })

  test('drops what is no longer wanted and keeps what the site added', () => {
    const site = siteWith({ to: 'kit', bundler: 'vite', docs: true, clay: ['gauge', 'ball'] })
    sync(site)
    writeFileSync(join(site, 'kit/own.ts'), '')
    writeFileSync(
      join(site, 'kit.config.json'),
      JSON.stringify({ to: 'kit', bundler: 'vite', clay: ['ball'] }),
    )
    expect(sync(site).exitCode).toBe(0)
    expect([has(site, 'clay/gauge.webp'), has(site, 'docs/search.tsx'), has(site, 'own.ts')]).toEqual([
      false,
      false,
      true,
    ])
  })

  test.each([
    ['icon', { icons: ['no-such-drawing'] }],
    ['clay piece', { clay: ['no-such-piece'] }],
  ])('refuses an unknown %s and leaves the copy as it was', (_, wanted) => {
    const site = siteWith({ to: 'kit', bundler: 'vite', clay: ['ball'] })
    sync(site)
    writeFileSync(join(site, 'kit.config.json'), JSON.stringify({ to: 'kit', bundler: 'vite', ...wanted }))
    const refused = sync(site)
    expect(refused.exitCode).not.toBe(0)
    expect(refused.stderr.toString()).toContain('no-such')
    expect(verify(site).exitCode).toBe(0)
    expect(has(site, 'clay/ball.webp')).toBe(true)
  })
})

describe('verify.mjs', () => {
  const fresh = () => {
    const site = siteWith({ to: 'kit', bundler: 'vite' })
    sync(site)
    return site
  }
  test.each([
    ['changed: button.tsx', (site: string) => appendFileSync(join(site, 'kit/button.tsx'), '\n')],
    ['missing: button.tsx', (site: string) => unlinkSync(join(site, 'kit/button.tsx'))],
    ['not of the kit: extra.ts', (site: string) => writeFileSync(join(site, 'kit/extra.ts'), '')],
  ])('fails with "%s"', (message, spoil) => {
    const site = fresh()
    spoil(site)
    const result = verify(site)
    expect(result.exitCode).toBe(1)
    expect(result.stderr.toString()).toContain(message)
  })
})

test('the kit has no picture of the platypus without his hat', () => {
  const his = readdirSync(join(root, 'clay')).filter((file) => file.startsWith('platypus'))
  expect(his.sort()).toEqual([
    'platypus-half.webp',
    'platypus-tiny.webp',
    'platypus-waits-half.webp',
    'platypus-waits-tiny.webp',
    'platypus-waits.webp',
    'platypus.webp',
  ])
})

test('every clay picture has a smaller one of the same shape for phones', () => {
  const sizeOf = (file: string) => {
    const bytes = readFileSync(join(root, 'clay', file))
    return [1 + bytes.readUIntLE(24, 3), 1 + bytes.readUIntLE(27, 3)] as const
  }
  const full = readdirSync(join(root, 'clay')).filter((file) => !/-(tiny|half)\.webp$/.test(file))
  for (const file of full) {
    const [width, height] = sizeOf(file)
    const [half, tall] = sizeOf(file.replace('.webp', '-half.webp'))
    expect(half).toBe(320)
    expect(Math.abs(tall - (320 * height) / width)).toBeLessThanOrEqual(1)
  }
})
