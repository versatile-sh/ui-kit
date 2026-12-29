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
  'header and footer': 19.5,
  'header and footer, loaded on reach': 61,
  form: 13,
  popups: 2.5,
  'popups, loaded on reach': 101,
  segmented: 1,
  slider: 0.8,
  css: 11,
}

/** The sheets that a part brings by itself, so that a page without the part does not load them. */
const OWN: Record<string, number> = {
  'styles/select.css': 0.9,
  'styles/slider.css': 0.7,
  'styles/stage.css': 1.3,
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

  test('the style sheets a site loads', () => {
    const size = kB(
      zipped(
        filesOf(/\.css$/)
          .filter(({ file }) => !(file in OWN))
          .map(({ text }) => text)
          .join('\n'),
      ),
    )
    console.log('kB gzip css', size)
    expect(size).toBeLessThanOrEqual(BUDGET['css'] ?? 0)
  })

  test.each(Object.entries(OWN))(
    '%s comes with its part and keeps the order of the layers',
    (file, budget) => {
      const own = filesOf(/\.css$/).find((sheet) => sheet.file === file)!.text
      const brought = filesOf(/\.tsx$/).filter(({ text }) => text.includes(`import './${file}'`))
      console.log('kB gzip', file, kB(zipped(own)))
      expect(kB(zipped(own))).toBeLessThanOrEqual(budget)
      expect(brought).toHaveLength(1)
      expect(own).toStartWith('@layer ui-sdk, theme, base, kit, components, utilities;\n@layer kit {')
    },
  )
})
