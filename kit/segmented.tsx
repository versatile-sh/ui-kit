'use client'

import type { ReactNode } from 'react'
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from '@ui-sdk/react/segmented-control'
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs'

export type Choice = { value: string; label: ReactNode; disabled?: boolean }

/** One choice out of a few. The thumb glides to it. A setting of the page is `quiet`: its thumb is grey, not the accent. */
export const Segmented = ({
  label,
  choices,
  value,
  onChange,
  quiet,
  name,
}: {
  label: string
  choices: Choice[]
  value: string
  onChange: (value: string) => void
  quiet?: boolean
  name?: string
}) => (
  <SegmentedControl
    className="k-segmented"
    aria-label={label}
    value={value}
    onValueChange={(next) => next !== null && onChange(next)}
    data-quiet={quiet || undefined}
    {...(name === undefined ? {} : { name })}
  >
    <SegmentedControlIndicator className="k-segmented-thumb" />
    {choices.map((choice) => (
      <SegmentedControlItem
        key={choice.value}
        className="k-segment"
        value={choice.value}
        disabled={choice.disabled ?? false}
      >
        {choice.label}
      </SegmentedControlItem>
    ))}
  </SegmentedControl>
)

export type Pane = Choice & { pane: ReactNode }

/** Panes that share one place, each behind its own tab. Every pane is in the page from the start. */
export const Panes = ({
  label,
  panes,
  first,
  className,
}: {
  label: string
  panes: Pane[]
  first?: string
  className?: string
}) => (
  <Tabs className={className} defaultValue={first ?? panes[0]?.value ?? ''}>
    <TabsList className="k-segmented" aria-label={label}>
      <TabsIndicator className="k-segmented-thumb" />
      {panes.map((pane) => (
        <TabsTab
          key={pane.value}
          className="k-segment"
          value={pane.value}
          disabled={pane.disabled ?? false}
        >
          {pane.label}
        </TabsTab>
      ))}
    </TabsList>
    {panes.map((pane) => (
      <TabsPanel key={pane.value} className="k-pane" value={pane.value} keepMounted>
        {pane.pane}
      </TabsPanel>
    ))}
  </Tabs>
)
