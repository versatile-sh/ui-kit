import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const NAMES = `arrow-down arrow-left arrow-right arrow-up-right arrows-clockwise book-open browsers butterfly
caret-down caret-right caret-up-down chart-bar chat-circle check check-circle clock code compass copy cube
discord-logo download-simple envelope-simple eye file-text flask gauge gear git-branch github-logo globe graph heart
house info lightning link linkedin-logo list list-checks lock-simple magnifying-glass markdown-logo microphone monitor
minus moon note-pencil package paper-plane-tilt pause play plug plus prohibit puzzle-piece question rocket-launch scales
seal-check shield-check sidebar-simple sliders-horizontal sparkle stack sun swap terminal-window timer translate trash
users video-camera warning wrench x x-logo`

const root = join(import.meta.dir, '..')
const regular = join(root, 'node_modules/@phosphor-icons/core/assets/regular')

const lines = NAMES.split(/\s+/).map((name) => {
  const svg = readFileSync(join(regular, `${name}.svg`), 'utf8')
  const paths = [...svg.matchAll(/ d="([^"]+)"/g)].map(([, d]) => d)
  if (paths.length === 0) throw new Error(`${name} has no path`)
  return `  '${name}':\n    '${paths.join('')}',`
})

writeFileSync(
  join(root, 'kit/drawings.ts'),
  [
    '/** Phosphor Icons 2.1.1, regular weight, MIT License, Copyright (c) 2023 Phosphor Icons. Made by bin/icons.ts. */',
    'export const DRAWINGS = {',
    ...lines,
    '} as const',
    '',
    'export type Drawing = keyof typeof DRAWINGS',
    '',
  ].join('\n'),
)
console.log(`${lines.length} drawings`)
