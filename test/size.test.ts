import { describe, expect, test } from 'bun:test'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { build, type Rolldown } from 'vite'
import { filesOf } from './styles'

const root = join(import.meta.dir, '..')
const zipped = (text: string | Uint8Array) => gzipSync(text).length
const kB = (bytes: number) => Math.round(bytes / 102.4) / 10

/** The JavaScript a browser gets for one entry, compressed, without React, which a site has anyway. */
async function weigh(entry: string) {
  const result = await build({
    configFile: false,
    root,
    logLevel: 'silent',
    define: { 'process.env.NODE_ENV': '"production"' },
    build: {
      write: false,
      modulePreload: false,
      rolldownOptions: {
        input: join(root, entry),
        external: /^react(-dom)?($|\/)/,
        preserveEntrySignatures: 'strict',
      },
      minify: 'oxc',
    },
  })
  const [{ output }] = [result].flat() as [Rolldown.RolldownOutput]
  const chunks = output.filter((chunk): chunk is Rolldown.OutputChunk => chunk.type === 'chunk')
  const byName = new Map(chunks.map((chunk) => [chunk.fileName, chunk]))
  const first = new Set<string>()
  const take = (name: string) => {
    if (first.has(name) || !byName.has(name)) return
    first.add(name)
    byName.get(name)!.imports.forEach(take)
  }
  chunks.filter((chunk) => chunk.isEntry).forEach((chunk) => take(chunk.fileName))
  const sum = (of: typeof chunks) => of.reduce((total, chunk) => total + zipped(chunk.code), 0)
  return {
    first: sum(chunks.filter((chunk) => first.has(chunk.fileName))),
    later: sum(chunks.filter((chunk) => !first.has(chunk.fileName))),
  }
}

const BUDGET: Record<string, number> = {
  'header and footer': 20,
  'header and footer, loaded on reach': 62,
  form: 88,
  'form, loaded on reach': 17,
  popups: 83,
  'popups, loaded on reach': 16,
  segmented: 36,
  slider: 36,
  'slider, loaded on reach': 1,
  css: 11,
}

describe('size, gzip', () => {
  test('JavaScript of each way into the kit', async () => {
    const entries = {
      'header and footer': 'test/size/shell.ts',
      form: 'kit/form.tsx',
      popups: 'kit/popups.tsx',
      segmented: 'kit/segmented.tsx',
      slider: 'kit/slider.tsx',
    }
    const sizes: Record<string, number> = {}
    for (const [name, entry] of Object.entries(entries)) {
      const { first, later } = await weigh(entry)
      sizes[name] = kB(first)
      if (later) sizes[`${name}, loaded on reach`] = kB(later)
    }
    console.log('kB gzip', sizes)
    expect(Object.entries(sizes).filter(([name, size]) => size > (BUDGET[name] ?? 0))).toEqual([])
  }, 60_000)

  test('all the style sheets', () => {
    const size = kB(
      zipped(
        filesOf(/\.css$/)
          .map(({ text }) => text)
          .join('\n'),
      ),
    )
    console.log('kB gzip css', size)
    expect(size).toBeLessThanOrEqual(BUDGET['css'] ?? 0)
  })
})
