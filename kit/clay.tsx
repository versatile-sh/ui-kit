import { cx, vars } from './cx'

export type ClayPiece = { src: string; width: number; height: number }

type ClayProps = {
  piece: ClayPiece
  /** How wide it is shown, as a CSS length. */
  size?: string
  /** Only for a piece that says something the text does not. */
  alt?: string
  /** The piece of the first screen: it is loaded before everything else. */
  first?: boolean
  arrives?: boolean
  /** It lies flat or hangs, so it has no shadow under it. */
  lies?: boolean
  className?: string
}

/** One object of modelling clay. It is squashed when pressed and moves like stop motion, never like the interface around it. */
export const Clay = ({ piece, size, alt = '', first, arrives, lies, className }: ClayProps) => (
  <span
    className={cx('k-clay', className)}
    data-arrives={arrives || undefined}
    data-lies={lies || undefined}
    style={size ? vars({ '--clay': size }) : undefined}
  >
    <img
      src={piece.src}
      width={piece.width}
      height={piece.height}
      alt={alt}
      draggable={false}
      decoding={first ? 'sync' : 'async'}
      loading={first ? 'eager' : 'lazy'}
      fetchPriority={first ? 'high' : 'auto'}
    />
  </span>
)
