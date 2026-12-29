'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { createTooltipController, Tooltip, TooltipContent } from '@ui-sdk/react/tooltip'
import type { Side } from './popups'

/** The words of a `Tip`. They are in a file of their own, so that a page fetches it only when somebody reaches for them. */
export default function TipWords({
  id,
  anchor,
  open,
  onClose,
  side,
  children,
}: {
  id: string
  anchor: HTMLElement
  open: boolean
  onClose: () => void
  side: Side
  children: ReactNode
}) {
  const [tip] = useState(() => createTooltipController())
  useEffect(() => {
    void (open ? tip.open({ anchor }) : tip.close())
  }, [tip, open, anchor])
  return (
    <Tooltip controller={tip} onOpenChange={(next) => !next && onClose()}>
      <TooltipContent id={id} className="k-tip" side={side} sideOffset={8} collisionPadding={12}>
        {children}
      </TooltipContent>
    </Tooltip>
  )
}
