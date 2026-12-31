import { useState, type CSSProperties } from 'react'
import type { ImageCropConfig } from '../content'

const SIZE_MAP: Record<string, string> = {
  full: '100%',
  large: '80%',
  medium: '60%',
  compact: '45%',
}

const RADIUS_MAP: Record<string, string> = {
  none: '0px',
  soft: '0.5rem',
  rounded: '1rem',
  pill: '1.75rem',
}

export function CroppedImage({
  src,
  crop,
  defaultAlt = '',
  className = 'wide',
}: {
  src?: string
  crop?: ImageCropConfig
  defaultAlt?: string
  className?: string
}) {
  const [measuredRatio, setMeasuredRatio] = useState<number>(0)

  if (!src?.trim()) return null

  const x = Math.max(0, Math.min(95, Number(crop?.x ?? 0) || 0))
  const y = Math.max(0, Math.min(95, Number(crop?.y ?? 0) || 0))
  const width = Math.max(5, Math.min(100 - x, Number(crop?.width ?? 100) || 100))
  const height = Math.max(5, Math.min(100 - y, Number(crop?.height ?? 100) || 100))
  const isCropped = x > 0.2 || y > 0.2 || width < 99.8 || height < 99.8

  const sizePct = SIZE_MAP[crop?.size || 'full'] || '100%'
  const align = crop?.align || 'center'
  const borderRadius = RADIUS_MAP[crop?.radius || 'soft'] || '0.5rem'
  const maxHeight = Math.max(0, Number(crop?.maxHeight ?? 0) || 0)
  const alt = crop?.alt?.trim() || defaultAlt
  const caption = crop?.caption?.trim() || ''

  const marginLeft = align === 'center' || align === 'right' ? 'auto' : '0'
  const marginRight = align === 'center' || align === 'left' ? 'auto' : '0'

  const figureStyle: CSSProperties = {
    width: sizePct,
    maxWidth: '100%',
    marginLeft,
    marginRight,
    marginTop: '1.5rem',
    marginBottom: '1.5rem',
  }

  if (!isCropped) {
    const imgStyle: CSSProperties = {
      width: '100%',
      height: 'auto',
      display: 'block',
      borderRadius,
      margin: 0,
      ...(maxHeight > 0 ? { maxHeight: `${maxHeight}px`, objectFit: 'cover' } : {}),
    }

    if (!caption && sizePct === '100%' && !maxHeight && borderRadius === '0.5rem') {
      return <img className={className} src={src} alt={alt} />
    }

    return (
      <figure style={figureStyle}>
        <img src={src} alt={alt} style={imgStyle} />
        {caption && <figcaption className="cropped-figure-caption">{caption}</figcaption>}
      </figure>
    )
  }

  const natRatio = Number(crop?.naturalRatio) || measuredRatio || 1.5
  const croppedRatio = ((width / 100) * natRatio) / (height / 100)

  const frameStyle: CSSProperties = {
    position: 'relative',
    overflow: 'hidden',
    width: maxHeight > 0 ? `min(100%, ${Math.round(maxHeight * croppedRatio)}px)` : '100%',
    aspectRatio: String(croppedRatio),
    borderRadius,
    marginLeft: align === 'center' || align === 'right' ? 'auto' : '0',
    marginRight: align === 'center' || align === 'left' ? 'auto' : '0',
  }

  const imgStyle: CSSProperties = {
    position: 'absolute',
    width: `${10000 / width}%`,
    height: `${10000 / height}%`,
    left: `${-(x / width) * 100}%`,
    top: `${-(y / height) * 100}%`,
    maxWidth: 'none',
    maxHeight: 'none',
    margin: 0,
    display: 'block',
  }

  return (
    <figure style={figureStyle}>
      <div style={frameStyle}>
        <img
          src={src}
          alt={alt}
          style={imgStyle}
          onLoad={(e) => {
            const nw = e.currentTarget.naturalWidth
            const nh = e.currentTarget.naturalHeight
            if (nw > 0 && nh > 0 && !crop?.naturalRatio) {
              setMeasuredRatio(nw / nh)
            }
          }}
        />
      </div>
      {caption && <figcaption className="cropped-figure-caption">{caption}</figcaption>}
    </figure>
  )
}
