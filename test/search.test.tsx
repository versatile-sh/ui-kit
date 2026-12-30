import { describe, expect, test } from 'bun:test'
import { FrameworkProvider } from 'fumadocs-core/framework'
import { initSimpleSearch } from 'fumadocs-core/search/server'
import { I18nProvider } from 'fumadocs-ui/contexts/i18n'
import { SearchProvider } from 'fumadocs-ui/contexts/search'
import { SiteHeader } from '../kit'
import { SearchButton, SearchGate } from '../kit/docs/search-gate'
import { appears, click, get, nameOf, render, settle, write } from './dom'

const { export: exported } = initSimpleSearch({
  indexes: [{ title: 'Install', content: 'One command, no setup.', url: '/docs/install' }],
})
const index = JSON.stringify(await exported())
const words = { menu: 'Menu', close: 'Close', theme: 'Theme' }
const router = { push: () => undefined, refresh: () => undefined }

const docs = (options: { from: string }) => (
  <FrameworkProvider useRouter={() => router} usePathname={() => '/docs'} useParams={() => ({})}>
    <I18nProvider locale="pt-BR">
      <SearchProvider SearchDialog={SearchGate} options={options}>
        <SiteHeader
          brand={<a href="/">vxc</a>}
          ways={[]}
          words={words}
          tools={<SearchButton label="Buscar" />}
        />
      </SearchProvider>
    </I18nProvider>
  </FrameworkProvider>
)

describe('SearchGate', () => {
  test('fetches the index only for somebody who opens the search, and says how it goes', async () => {
    const asked: string[] = []
    let arrives: () => void = () => undefined
    const arrived = new Promise<void>((done) => (arrives = done))
    globalThis.fetch = Object.assign(
      async (file: unknown) => {
        asked.push(String(file))
        await arrived
        return new Response(index)
      },
      { preconnect: () => undefined },
    )
    await render(docs({ from: '/search-pt.json' }))
    await settle(50)
    expect(asked).toEqual([])
    expect(nameOf(get('[aria-haspopup=dialog]'))).toBe('Buscar')
    await click(get('[aria-label=Buscar]'))
    const window = await appears('.k-search')
    await settle(20)
    expect(asked).toEqual(['/search-pt.json'])
    await write(get<HTMLInputElement>('input', window), 'nowhere')
    await settle(200)
    expect(get('.k-search-said').textContent).toBe('Buscando…')
    arrives()
    await settle(200)
    expect(get('.k-search-said').textContent).toBe('Nada encontrado')
    await write(get<HTMLInputElement>('input', window), 'command')
    await settle(200)
    expect(get('[role=option]').textContent).toContain('Install')
  })
})
