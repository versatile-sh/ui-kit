import { readFileSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'

export const kit = join(import.meta.dir, '../kit')

/** Every selector of a sheet, with the blocks it stands in. */
export function selectorsOf(text: string) {
  const under: string[] = []
  const found: { selector: string; under: string[] }[] = []
  for (const [, words = '', mark] of text.matchAll(/([^{};]*)([{};])/g)) {
    if (mark === '}') under.pop()
    if (mark !== '{') continue
    const selector = words.trim().replace(/\s+/g, ' ')
    found.push({ selector, under: [...under] })
    under.push(selector)
  }
  return found
}

export const filesOf = (suffix: RegExp) =>
  readdirSync(kit, { recursive: true, encoding: 'utf8' })
    .filter((file) => suffix.test(file))
    .sort()
    .map((file) => ({ file: relative(kit, join(kit, file)), text: readFileSync(join(kit, file), 'utf8') }))
