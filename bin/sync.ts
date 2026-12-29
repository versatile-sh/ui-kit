import { createHash } from 'node:crypto'
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { DRAWINGS, type Drawing } from '../kit/drawings'

/** What a site says about its copy of the kit, in `kit.config.json` beside its package.json. */
type Site = {
  to: string
  bundler: 'vite' | 'next'
  docs?: boolean
  router?: boolean
  clay?: string[]
  icons?: Drawing[]
}

/** The drawings that the parts of the kit show by themselves. */
const OWN: Drawing[] = [
  'arrow-right',
  'caret-down',
  'check',
  'copy',
  'github-logo',
  'list',
  'magnifying-glass',
  'moon',
  'sidebar-simple',
  'sun',
  'x',
]

const root = join(import.meta.dir, '..')
const site = process.argv[2]
if (!site || !existsSync(join(site, 'kit.config.json'))) {
  console.error('usage: bun bin/sync.ts <folder of a site that has a kit.config.json>')
  process.exit(1)
}

const {
  to,
  bundler,
  docs = false,
  router = false,
  clay = [],
  icons = [],
}: Site = JSON.parse(readFileSync(join(site, 'kit.config.json'), 'utf8'))
const target = join(site, to)
const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as { version: string }

const filesIn = (folder: string): string[] =>
  readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(folder, join(entry.parentPath, entry.name)))
    .sort()

const hash = (file: string): string =>
  createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 16)

/** The width and height of a WebP file with transparency, read from its header. */
function sizeOf(file: string): { width: number; height: number } {
  const bytes = readFileSync(file)
  if (bytes.toString('latin1', 12, 16) !== 'VP8X') throw new Error(`${file} is not an extended WebP`)
  return { width: 1 + bytes.readUIntLE(24, 3), height: 1 + bytes.readUIntLE(27, 3) }
}

const halfOf = (piece: string): string | undefined =>
  existsSync(join(root, 'clay', `${piece}-half.webp`)) ? `${piece}-half` : undefined

const nameOf = (piece: string): string => piece.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase())

const drawn = [...new Set([...OWN, ...icons])].sort()
const unknown = [
  ...drawn.filter((name) => !(name in DRAWINGS)).map((name) => `drawing ${name} (add it in bin/icons.ts)`),
  ...clay
    .filter((piece) => !existsSync(join(root, 'clay', `${piece}.webp`)))
    .map((piece) => `clay piece ${piece}`),
]
if (unknown.length > 0) {
  console.error(`the kit has no ${unknown.join(', ')}`)
  process.exit(1)
}

const listed = join(target, 'kit.lock.json')
if (existsSync(listed)) {
  const { files } = JSON.parse(readFileSync(listed, 'utf8')) as { files: Record<string, string> }
  for (const file of Object.keys(files)) if (existsSync(join(target, file))) rmSync(join(target, file))
}

for (const file of filesIn(join(root, 'kit'))) {
  if (!docs && file.startsWith('docs/')) continue
  if (!router && file.startsWith('router/')) continue
  mkdirSync(dirname(join(target, file)), { recursive: true })
  cpSync(join(root, 'kit', file), join(target, file))
}

writeFileSync(
  join(target, 'drawings.ts'),
  [
    ...readFileSync(join(root, 'kit/drawings.ts'), 'utf8').split('\n').slice(0, 2),
    ...drawn.map((name) => `  '${name}':\n    '${DRAWINGS[name]}',`),
    '} as const',
    '',
    'export type Drawing = keyof typeof DRAWINGS',
    '',
  ].join('\n'),
)

if (clay.length > 0) {
  mkdirSync(join(target, 'clay'), { recursive: true })
  const pictures = clay.flatMap((piece) => [piece, halfOf(piece)].filter((one) => one !== undefined))
  for (const one of pictures) cpSync(join(root, 'clay', `${one}.webp`), join(target, 'clay', `${one}.webp`))
  const source = bundler === 'next' ? '.src' : ''
  writeFileSync(
    join(target, 'clay-pieces.ts'),
    [
      ...pictures.map((one) => `import ${nameOf(one)} from './clay/${one}.webp'`),
      '',
      '/** The clay objects of this site, with their sizes. Made by the sync of the kit. */',
      'export const clay = {',
      ...clay.map((piece) => {
        const { width, height } = sizeOf(join(root, 'clay', `${piece}.webp`))
        const half = halfOf(piece)
        const small = half ? ` half: ${nameOf(half)}${source},` : ''
        return `  ${nameOf(piece)}: { src: ${nameOf(piece)}${source},${small} width: ${width}, height: ${height} },`
      }),
      '}',
      '',
    ].join('\n'),
  )
}

const files = Object.fromEntries(
  filesIn(target)
    .filter((file) => file !== 'kit.lock.json')
    .map((file) => [file, hash(join(target, file))]),
)
writeFileSync(listed, `${JSON.stringify({ kit: version, files }, null, 2)}\n`)
console.log(`kit ${version}: ${Object.keys(files).length} files in ${target}`)
