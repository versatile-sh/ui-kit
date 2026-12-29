'use client'

import { createContext, use, type ComponentProps, type ComponentType, type ReactNode } from 'react'

export type LinkProps = Omit<ComponentProps<'a'>, 'href'> & { href: string }

const Plain = (props: LinkProps) => <a {...props} />

const Router = createContext<ComponentType<LinkProps>>(Plain)

/** Gives every part of the kit the link component of the site's own router. */
export const LinkProvider = ({
  link,
  children,
}: {
  link: ComponentType<LinkProps>
  children: ReactNode
}) => <Router value={link}>{children}</Router>

const OUTSIDE = /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i

/** A link that stays inside the router for pages of the site and is a plain anchor for everything else. */
export function KitLink(props: LinkProps) {
  const Inside = use(Router)
  return OUTSIDE.test(props.href) ? <a {...props} /> : <Inside {...props} />
}
