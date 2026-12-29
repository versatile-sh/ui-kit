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
