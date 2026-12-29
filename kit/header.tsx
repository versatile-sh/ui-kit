'use client'

import { lazy, Suspense, useState, type ComponentProps, type ReactNode } from 'react'
import { Button, RoundButton } from './button'
import { cx, vars } from './cx'
import { Icon } from './icon'
import { KitLink } from './link'
import { isDark, switchTheme } from './theme'

const load = () => import('./header-sheet')
const HeaderSheet = lazy(load)

export type Way = { href: string; label: string; current?: boolean }

const tell = (node: HTMLElement | null) => node?.setAttribute('aria-checked', String(isDark()))

/** Turns the page between light and dark, with the sun and the moon side by side. Its label names the dark theme, which is on or off. */
export const ThemeSwitch = ({ label }: { label: string }) => (
  <button
    ref={tell}
    type="button"
    role="switch"
    aria-checked="false"
    className="k-turner k-theme"
    aria-label={label}
    title={label}
    onClick={({ currentTarget }) => switchTheme(currentTarget, () => tell(currentTarget))}
  >
    <span className="k-turner-thumb" aria-hidden="true" />
    <span>
      <Icon name="sun" />
    </span>
    <span>
      <Icon name="moon" />
    </span>
  </button>
)

export type Tongue = { href: string; tag: string; name: string; short: string; current?: boolean }

/** The languages of the site side by side, each one a link to this same page in it. */
export const LanguageSwitch = ({ label, tongues }: { label: string; tongues: Tongue[] }) => (
  <div
    className="k-turner"
    role="group"
    aria-label={label}
    style={vars({
      '--at': Math.max(
        0,
        tongues.findIndex(({ current }) => current),
      ),
    })}
  >
    <span className="k-turner-thumb" aria-hidden="true" />
    {tongues.map(({ href, tag, name, short, current }) => (
      <KitLink
        key={tag}
        href={href}
        hrefLang={tag}
        lang={tag}
        aria-label={name}
        aria-current={current ? 'true' : undefined}
      >
        {short}
      </KitLink>
    ))}
  </div>
)

type HeaderProps = Omit<ComponentProps<'header'>, 'children'> & {
  /** The mark and the name of the site, inside a link home. */
  brand: ReactNode
  ways: Way[]
  words: { menu: string; close: string; theme: string; language?: string; code?: string }
  tongues?: Tongue[] | undefined
  code?: string | undefined
  /** The one main action of the site. */
  action?: { href: string; label: string } | undefined
  /** What stands before the brand, for example the button of the docs menu on a phone. */
  leading?: ReactNode
  /** What stands before the switches, for example the search. */
  tools?: ReactNode
}

/** The one header of the family, the same on the first page and in the docs. */
export function SiteHeader({
  brand,
  ways,
  words,
  tongues,
  code,
  action,
  leading,
  tools,
  className,
  ...rest
}: HeaderProps) {
  const [open, setOpen] = useState(false)
  const [wanted, setWanted] = useState(false)
  const ready = () => void load()
  const long = ways.length > 4
  const languages = tongues && tongues.length > 1 && (
    <LanguageSwitch label={words.language ?? ''} tongues={tongues} />
  )
  return (
    <header {...rest} className={cx('k-header', className)} data-long={long || undefined}>
      <div className="k-header-row">
        {leading}
        {brand}
        <nav className="k-nav" aria-label={words.menu}>
          {ways.map(({ href, label, current }) => (
            <KitLink
              key={href}
              className="k-nav-link"
              href={href}
              aria-current={current ? 'page' : undefined}
            >
              {label}
            </KitLink>
          ))}
        </nav>
        <div className="k-tools">
          {tools && (
            <div className="k-tools-own" data-stays="">
              {tools}
            </div>
          )}
          {languages}
          <div className="k-tools-theme" data-stays="">
            <ThemeSwitch label={words.theme} />
          </div>
          {code && <RoundButton icon="github-logo" label={words.code ?? 'GitHub'} href={code} />}
          {action && (
            <Button main href={action.href}>
              {action.label}
            </Button>
          )}
          <RoundButton
            className="k-menu-button"
            icon="list"
            label={words.menu}
            aria-haspopup="dialog"
            aria-expanded={open}
            onPointerEnter={ready}
            onFocus={ready}
            onClick={() => {
              setWanted(true)
              setOpen(true)
            }}
          />
        </div>
      </div>
      {wanted && (
        <Suspense>
          <HeaderSheet
            open={open}
            onOpenChange={setOpen}
            until={long ? '70rem' : '60rem'}
            brand={brand}
            ways={ways}
            words={words}
          >
            {languages}
            {code && <RoundButton icon="github-logo" label={words.code ?? 'GitHub'} href={code} />}
            {action && (
              <Button main href={action.href}>
                {action.label}
              </Button>
            )}
          </HeaderSheet>
        </Suspense>
      )}
    </header>
  )
}
