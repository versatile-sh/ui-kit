/** The colours a card takes from the accent of its site. */
export const ACCENTS = {
  lime: { fill: '#c6f432', stroke: '#a9dc12', wash: '#f8fde6' },
  violet: { fill: '#d9ccff', stroke: '#7044e0', wash: '#f8f5ff' },
  pink: { fill: '#ffc4d4', stroke: '#ff6d9b', wash: '#fff6f8' },
} as const

/** The words and the scene of one share card. `last` is the line with the stroke below it. */
export type Card = {
  scene: string
  accent: keyof typeof ACCENTS
  name: string
  host: string
  lines: readonly string[]
  last: string
  say: string
}

const mitoshi = { scene: 'mitoshi', accent: 'violet', name: 'mitoshi' } as const
const vxc = { scene: 'vxc', accent: 'lime', name: 'vxc', host: 'vxc.versatile.sh' } as const

/** Every share card of the Versatile sites, by the name of its picture. */
export const CARDS: Record<string, Card> = {
  versatile: {
    scene: 'versatile',
    accent: 'lime',
    name: 'versatile',
    host: 'versatile.sh',
    lines: ['Run anywhere.', 'Run anything.'],
    last: 'Be versatile.',
    say: 'Open source tools for developers',
  },
  live: {
    scene: 'live',
    accent: 'lime',
    name: 'live',
    host: 'live.versatile.sh',
    lines: ['Share anything.'],
    last: 'Watch anywhere.',
    say: 'Screen, voice and camera from one link',
  },
  'mitoshi-home': {
    ...mitoshi,
    host: 'mitoshi.versatile.sh',
    lines: ['Know why your', 'pipeline is slow,'],
    last: 'and why it failed.',
    say: 'A dashboard for GitHub Actions',
  },
  'mitoshi-home-pt-br': {
    ...mitoshi,
    host: 'mitoshi.versatile.sh/pt-br',
    lines: ['Saiba por que sua', 'pipeline demora'],
    last: 'e por que ela falhou.',
    say: 'Um painel para o GitHub Actions',
  },
  'mitoshi-docs': {
    ...mitoshi,
    host: 'mitoshi.versatile.sh/docs',
    lines: ['What do you want'],
    last: 'to see first?',
    say: 'Documentation',
  },
  'mitoshi-docs-pt-br': {
    ...mitoshi,
    host: 'mitoshi.versatile.sh/pt-br/docs',
    lines: ['O que você quer'],
    last: 'ver primeiro?',
    say: 'Documentação',
  },
  'mitoshi-blog': {
    ...mitoshi,
    host: 'mitoshi.versatile.sh/blog',
    lines: ['Notes from the'],
    last: 'Mitoshi team.',
    say: 'Blog',
  },
  'mitoshi-blog-pt-br': {
    ...mitoshi,
    host: 'mitoshi.versatile.sh/pt-br/blog',
    lines: ['Notas do time'],
    last: 'do Mitoshi.',
    say: 'Blog',
  },
  'vxc-en': {
    ...vxc,
    lines: ['High-performance', 'Go tools.'],
    last: 'Same output.',
    say: 'The same findings as the tools you run today',
  },
  'vxc-pt-br': {
    ...vxc,
    lines: ['Ferramentas Go de', 'alto desempenho.'],
    last: 'Mesma saída.',
    say: 'Os mesmos achados das que você já usa',
  },
  bench: {
    scene: 'bench',
    accent: 'pink',
    name: 'bench',
    host: 'bench.versatile.sh',
    lines: ['Do AI tools really', 'make Claude'],
    last: 'cheaper?',
    say: 'The same job with and without each tool',
  },
  setsuzoku: {
    scene: 'setsuzoku',
    accent: 'pink',
    name: 'setsuzoku',
    host: 'setsuzoku.versatile.sh',
    lines: ['A tool runs only'],
    last: 'where it is proven.',
    say: 'One program around the tools that save tokens',
  },
  vtc: {
    scene: 'vtc',
    accent: 'lime',
    name: 'vtc',
    host: 'vtc.versatile.sh',
    lines: ['Split the test suite.'],
    last: 'Lose no test.',
    say: 'A test coordinator',
  },
  shinsoku: {
    scene: 'shinsoku',
    accent: 'lime',
    name: 'shinsoku',
    host: 'shinsoku.versatile.sh',
    lines: ['Run what changed.'],
    last: 'Skip what did not.',
    say: 'A task runner',
  },
}
