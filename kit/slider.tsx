'use client'

import type { ReactNode } from 'react'
import { Field, FieldLabel } from '@ui-sdk/react/field'
import {
  Slider as SliderRoot,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from '@ui-sdk/react/slider'

/** A number on a scale, with its label and its value above the track. */
export const Slider = ({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  format,
}: {
  label: ReactNode
  value: number
  onChange: (value: number) => void
  min: number
  max: number
  step?: number
  format?: Intl.NumberFormatOptions
}) => (
  <Field className="k-slider">
    <SliderRoot
      value={value}
      onValueChange={(next) => onChange(next)}
      min={min}
      max={max}
      step={step}
      thumbAlignment="edge"
      {...(format ? { format } : {})}
    >
      <div className="k-slider-head">
        <FieldLabel className="k-field-label">{label}</FieldLabel>
        <SliderValue className="k-slider-value" />
      </div>
      <SliderControl className="k-slider-control">
        <SliderTrack className="k-slider-track">
          <SliderIndicator className="k-slider-filled" />
          <SliderThumb className="k-slider-thumb" />
        </SliderTrack>
      </SliderControl>
    </SliderRoot>
  </Field>
)
