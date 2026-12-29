'use client'

import { cloneElement, type ComponentProps, type ReactElement, type ReactNode } from 'react'
import {
  Dialog as DialogRoot,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@ui-sdk/react/dialog'
import { Menu as MenuRoot, MenuContent, MenuItem, MenuTrigger } from '@ui-sdk/react/menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '@ui-sdk/react/tooltip'
import { cx } from './cx'
import { Icon, type Drawing } from './icon'

type DialogProps = {
  /** The control that opens it, for example a kit `Button`. Leave it out when `open` is held outside. */
  trigger?: ReactElement
  open?: boolean
  onOpenChange?: (open: boolean) => void
  title: ReactNode
  say?: ReactNode
  close: string
  className?: string
  children?: ReactNode
}

/** A task of its own over the page. It holds the focus, closes with Escape and gives the focus back. */
export const Dialog = ({
  trigger,
  open,
  onOpenChange,
  title,
  say,
  close,
  className,
  children,
}: DialogProps) => (
  <DialogRoot
    {...(open === undefined ? {} : { open })}
    {...(onOpenChange ? { onOpenChange: (next: boolean) => onOpenChange(next) } : {})}
  >
    {trigger && <DialogTrigger render={trigger} />}
    <DialogBackdrop className="k-veil" />
    <DialogContent className={cx('k-dialog', className)}>
      <div className="k-dialog-head">
        <DialogTitle className="k-dialog-title">{title}</DialogTitle>
        <DialogClose className="k-round" data-kind="quiet" data-size="small" aria-label={close} title={close}>
          <Icon name="x" />
        </DialogClose>
      </div>
      {say && <DialogDescription className="k-dialog-say">{say}</DialogDescription>}
      {children}
    </DialogContent>
  </DialogRoot>
)

export type Action = {
  value: string
  label: ReactNode
  note?: ReactNode
  icon?: Drawing
  /** A choice that leads to another page is a link. */
  render?: ReactElement
  chosen?: boolean
}

/** Actions behind one button. It opens under it, and the arrow keys and typing find an item. */
export const Menu = ({
  trigger,
  actions,
  onAction,
  align = 'start',
}: {
  trigger: ReactElement
  actions: Action[]
  onAction?: (value: string) => void
  align?: 'start' | 'center' | 'end'
}) => (
  <MenuRoot {...(onAction ? { onAction: (value: string) => onAction(value) } : {})}>
    <MenuTrigger render={trigger} />
    <MenuContent className="k-popup" side="bottom" align={align} sideOffset={8} collisionPadding={16}>
      {actions.map(({ value, label, note, icon, render, chosen }) => (
        <MenuItem
          key={value}
          className="k-popup-item"
          value={value}
          data-chosen={chosen || undefined}
          {...(render ? { render } : {})}
        >
          {icon && <Icon name={icon} />}
          <span>
            {label}
            {note && <small>{note}</small>}
          </span>
          {chosen && <Icon name="check" />}
        </MenuItem>
      ))}
    </MenuContent>
  </MenuRoot>
)

/** A few words about a control, shown when the pointer rests on it or the keyboard reaches it. */
export const Tip = ({
  words,
  side = 'top',
  children,
}: {
  words: ReactNode
  side?: ComponentProps<typeof TooltipContent>['side']
  children: ReactElement<{ title?: string }>
}) => (
  <Tooltip>
    <TooltipTrigger render={cloneElement(children, { title: '' })} />
    <TooltipContent className="k-tip" side={side} sideOffset={8} collisionPadding={12}>
      {words}
    </TooltipContent>
  </Tooltip>
)
