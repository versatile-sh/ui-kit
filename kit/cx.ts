import type { CSSProperties } from 'react'

/** Joins the class names that are there. */
export const cx = (...names: (string | false | null | undefined)[]): string => names.filter(Boolean).join(' ')

/** Hands values to the style sheet as custom properties. */
export const vars = (values: CSSProperties & Record<`--${string}`, string | number>): CSSProperties => values
