'use client'

import type { ComponentProps, ReactNode } from 'react'
import { Checkbox, CheckboxIndicator } from '@ui-sdk/react/checkbox'
import { Field, FieldDescription, FieldError, FieldLabel } from '@ui-sdk/react/field'
import { Input } from '@ui-sdk/react/input'
import {
  Select as SelectRoot,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from '@ui-sdk/react/select'
import { Switch as SwitchRoot, SwitchThumb } from '@ui-sdk/react/switch'
import { Textarea } from '@ui-sdk/react/textarea'
import { cx } from './cx'
import { Icon } from './icon'

type Labelled = { label: ReactNode; note?: ReactNode | undefined; className?: string | undefined }

const Framed = ({ label, note, className, children }: Labelled & { children: ReactNode }) => (
  <Field className={cx('k-field', className)}>
    <FieldLabel className="k-field-label">{label}</FieldLabel>
    {children}
    {note && <FieldDescription className="k-field-note">{note}</FieldDescription>}
    <FieldError className="k-field-error" />
  </Field>
)

/** A line of text with its label, its note and the error it shows. */
export const TextField = ({
  label,
  note,
  className,
  ...rest
}: Labelled & Omit<ComponentProps<typeof Input>, 'className'>) => (
  <Framed label={label} note={note} className={className}>
    <Input {...rest} className="k-input" />
  </Framed>
)

/** A longer text with its label, its note and the error it shows. */
export const TextArea = ({
  label,
  note,
  className,
  ...rest
}: Labelled & Omit<ComponentProps<typeof Textarea>, 'className'>) => (
  <Framed label={label} note={note} className={className}>
    <Textarea {...rest} className="k-input" />
  </Framed>
)

export type Item = { value: string; label: string }

/** One value out of a list that opens under its button. */
export const Select = ({
  label,
  note,
  className,
  items,
  value,
  onChange,
  placeholder,
  name,
}: Labelled & {
  items: Item[]
  value?: string
  onChange?: (value: string) => void
  placeholder?: string
  name?: string
}) => (
  <Framed label={label} note={note} className={className}>
    <SelectRoot
      items={items}
      {...(value === undefined ? {} : { value })}
      {...(placeholder === undefined ? {} : { placeholder })}
      {...(name === undefined ? {} : { name })}
      {...(onChange ? { onValueChange: (next: string | null) => next !== null && onChange(next) } : {})}
    >
      <SelectTrigger className="k-input">
        <SelectValue />
        <Icon name="caret-down" />
      </SelectTrigger>
      <SelectContent className="k-popup" sideOffset={8} collisionPadding={16}>
        {items.map((item) => (
          <SelectItem key={item.value} className="k-popup-item" value={item.value}>
            {item.label}
            <SelectItemIndicator className="k-popup-check">
              <Icon name="check" />
            </SelectItemIndicator>
          </SelectItem>
        ))}
      </SelectContent>
    </SelectRoot>
  </Framed>
)

type Toggled = {
  checked: boolean
  onChange: (checked: boolean) => void
  label: ReactNode
  note?: ReactNode
  disabled?: boolean
}

/** Something that is on or off and takes effect at once. */
export const Switch = ({ checked, onChange, label, note, disabled = false }: Toggled) => (
  <Field className="k-toggled">
    <SwitchRoot
      className="k-switch"
      checked={checked}
      onCheckedChange={(next) => onChange(next)}
      disabled={disabled}
    >
      <SwitchThumb />
    </SwitchRoot>
    <FieldLabel className="k-field-label">{label}</FieldLabel>
    {note && <FieldDescription className="k-field-note">{note}</FieldDescription>}
  </Field>
)

/** Something that is agreed to or picked, and sent with the form. */
export const Check = ({ checked, onChange, label, note, disabled = false }: Toggled) => (
  <Field className="k-toggled">
    <Checkbox
      className="k-check"
      checked={checked}
      onCheckedChange={(next) => onChange(next === true)}
      disabled={disabled}
    >
      <CheckboxIndicator>
        <Icon name="check" />
      </CheckboxIndicator>
    </Checkbox>
    <FieldLabel className="k-field-label">{label}</FieldLabel>
    {note && <FieldDescription className="k-field-note">{note}</FieldDescription>}
  </Field>
)
