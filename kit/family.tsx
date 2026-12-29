import { Clay, type ClayPiece } from './clay'
import { KitLink } from './link'

type Member = 'versatile' | 'vxc' | 'live' | 'mitoshi'

const HOMES: Record<Member, string> = {
  versatile: 'https://versatile.sh',
  vxc: 'https://vxc.versatile.sh',
  live: 'https://live.versatile.sh',
  mitoshi: 'https://mitoshi.versatile.sh',
}

const WORDS: Record<'en' | 'pt' | 'es', { title: string } & Record<Member, string>> = {
  en: {
    title: 'The family',
    versatile: 'Everything we build',
    vxc: 'Go tools that do not make you wait',
    live: 'A video room in one link',
    mitoshi: 'What to fix first in your CI',
  },
  pt: {
    title: 'A família',
    versatile: 'Tudo o que a gente constrói',
    vxc: 'Ferramentas de Go que não te deixam esperando',
    live: 'Uma sala de vídeo num link',
    mitoshi: 'O que corrigir primeiro no seu CI',
  },
  es: {
    title: 'La familia',
    versatile: 'Todo lo que construimos',
    vxc: 'Herramientas de Go que no te hacen esperar',
    live: 'Una sala de video en un enlace',
    mitoshi: 'Qué corregir primero en tu CI',
  },
}

/** The other public products, each with its own clay object. A site gives the pieces of the others and not its own. */
export function Family({
  lang,
  pieces,
}: {
  lang: 'en' | 'pt' | 'es'
  pieces: Partial<Record<Member, ClayPiece>>
}) {
  const words = WORDS[lang]
  return (
    <nav aria-label={words.title}>
      <ul className="k-family">
        {(Object.keys(HOMES) as Member[]).map((member) => {
          const piece = pieces[member]
          return (
            piece && (
              <li key={member}>
                <KitLink href={HOMES[member]}>
                  <Clay piece={piece} size="2.75rem" />
                  <span>
                    <b>{member}</b>
                    {words[member]}
                  </span>
                </KitLink>
              </li>
            )
          )
        })}
      </ul>
    </nav>
  )
}
