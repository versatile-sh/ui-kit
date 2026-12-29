'use client'

import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
  type SharedProps,
} from 'fumadocs-ui/components/dialog/search'
import { useI18n } from 'fumadocs-ui/contexts/i18n'
import { useStaticSearch } from 'fumadocs-core/search/client'

/** The search of the docs. Its index is a static file of the site, so there is no search server. */
export default function DocsSearch(props: SharedProps) {
  const { locale } = useI18n()
  const search = useStaticSearch(locale === undefined ? {} : { locale })
  return (
    <SearchDialog {...search} {...props}>
      <SearchDialogOverlay className="k-veil" />
      <SearchDialogContent className="k-search">
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>
        <SearchDialogList />
      </SearchDialogContent>
    </SearchDialog>
  )
}
