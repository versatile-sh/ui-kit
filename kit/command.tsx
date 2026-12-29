'use client'

import { Fragment, useEffect, useRef, useState } from 'react'
import { RoundButton } from './button'
import { Icon } from './icon'

/** Copies a text and shows a check for a moment. The words tell a screen reader what happened. */
export function CopyButton({ text, label, done }: { text: string; label: string; done: string }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const copy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 1600)
  }
  return (
    <>
      <RoundButton
        className="k-copy"
        icon="copy"
        label={label}
        quiet
        size="small"
        data-done={copied || undefined}
        onClick={() => void copy().catch(() => undefined)}
      >
        <Icon name="check" />
      </RoundButton>
      <span className="k-hidden" role="status">
        {copied ? done : ''}
      </span>
    </>
  )
}

/** A command that may only break at a space or after a slash, never inside a word. */
const breakable = (text: string) =>
  text.split(/(?<=[^/]\/)(?=[^/])/).map((part, index) => (
    <Fragment key={index}>
      {index > 0 && <wbr />}
      {part}
    </Fragment>
  ))

/** One command to run, with a prompt that is not part of its text and a button that copies it. A long text to copy, such as a prompt for an agent, stands behind the short words of `shown`. */
export const Command = ({
  text,
  shown,
  copy = 'Copy',
  copied = 'Copied',
}: {
  text: string
  shown?: string | undefined
  copy?: string
  copied?: string
}) => (
  <div className="k-command">
    <code data-prompt={shown ? 'none' : undefined}>{shown ?? breakable(text)}</code>
    <CopyButton text={text} label={copy} done={copied} />
  </div>
)
