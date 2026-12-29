import { readFileSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'

export const kit = join(import.meta.dir, '../kit')

export const filesOf = (suffix: RegExp) =>
  readdirSync(kit, { recursive: true, encoding: 'utf8' })
    .filter((file) => suffix.test(file))
    .map((file) => ({ file: relative(kit, join(kit, file)), text: readFileSync(join(kit, file), 'utf8') }))
