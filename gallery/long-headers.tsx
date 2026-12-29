import { useState } from 'react'
import { RoundButton, SiteHeader } from '../kit'

const labels = {
  pt: {
    name: 'Português',
    ways: ['Produtos', 'Conectores', 'Skills', 'Benchmarks', 'Posts', 'Sobre'],
    action: 'Fale com a gente',
  },
  es: {
    name: 'Español',
    ways: ['Productos', 'Conectores', 'Skills', 'Benchmarks', 'Posts', 'Acerca de'],
    action: 'Habla con nosotros',
  },
} as const

const tongues = (current: string) =>
  [
    ['en', 'English'],
    ['pt-BR', 'Português'],
    ['es', 'Español'],
  ].map(([tag = '', name = '']) => ({
    href: `#${tag}`,
    tag,
    name,
    short: tag.slice(0, 2).toUpperCase(),
    current: tag.startsWith(current),
  }))

/** The widest headers the sites have: six ways, three languages and the main action, then with search and code too. */
export const LongHeaders = () => (
  <>
    {(['pt', 'es'] as const).flatMap((lang) =>
      [false, true].map((full) => {
        const { name, ways, action } = labels[lang]
        return (
          <div key={`${lang}-${full}`} data-long={`${lang}${full ? '-full' : ''}`}>
            <p className="g-name k-wide">
              {name}: six ways, three languages, main action{full ? ', search and code' : ''}
            </p>
            <SiteHeader
              className="g-still"
              brand={
                <a className="k-brand" href="#top">
                  versatile
                </a>
              }
              ways={ways.map((label, at) => ({ href: `#${lang}-${at}`, label, current: at === 3 }))}
              words={{ menu: `Menu ${name} ${full}`, close: 'Close', theme: 'Theme', language: 'Language' }}
              tongues={tongues(lang)}
              action={{ href: '#talk', label: action }}
              {...(full
                ? {
                    code: 'https://github.com/versatile-sh',
                    tools: <RoundButton icon="magnifying-glass" label="Search" />,
                  }
                : {})}
            />
          </div>
        )
      }),
    )}
  </>
)

/** A header whose ways stand only in the menu of a narrow window, and whose language changes in place. */
export function FoldedHeader() {
  const [tag, setTag] = useState('en')
  return (
    <div data-long="folded">
      <p className="g-name k-wide">
        Its ways only in the menu of a narrow window, its language changed in place
      </p>
      <SiteHeader
        className="g-still"
        brand={
          <a className="k-brand" href="#top">
            live
          </a>
        }
        ways={['Rooms', 'Discord', 'Code'].map((label) => ({ href: `#${label}`, label }))}
        instead={
          <>
            <RoundButton quiet icon="github-logo" label="Code" />
            <RoundButton quiet icon="discord-logo" label="Discord" />
          </>
        }
        words={{ menu: 'Menu folded', close: 'Close', theme: 'Theme', language: 'Language' }}
        tongues={tongues(tag.slice(0, 2))}
        onTongue={setTag}
      />
    </div>
  )
}
