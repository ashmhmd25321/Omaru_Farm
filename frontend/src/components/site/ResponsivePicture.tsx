import type { ImgHTMLAttributes } from 'react'
import { resolveResponsiveImage } from '@/utils/optimizedImage'
import { staticUrl } from '@/utils/staticUrl'

type Props = {
  src: string
  alt: string
  className?: string
  sizes?: string
  priority?: boolean
  /** When false, skip rendering the image (e.g. off-slide heroes). */
  active?: boolean
} & Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt' | 'srcSet' | 'sizes'>

/**
 * Serves optimized WebP + resized JPEG when a known variant exists.
 * Falls back to the original `src` otherwise.
 */
export function ResponsivePicture({
  src,
  alt,
  className,
  sizes = '100vw',
  priority = false,
  active = true,
  ...imgProps
}: Props) {
  if (!active) return null

  const responsive = resolveResponsiveImage(src, sizes)
  const loading = priority ? 'eager' : 'lazy'
  const fetchPriority = priority ? 'high' : 'auto'

  if (!responsive) {
    return (
      <img
        src={staticUrl(src)}
        alt={alt}
        className={className}
        loading={loading}
        fetchPriority={fetchPriority}
        decoding={priority ? 'sync' : 'async'}
        {...imgProps}
      />
    )
  }

  return (
    <picture>
      <source type="image/webp" srcSet={responsive.webpSrcSet} sizes={responsive.sizes} />
      <source type="image/jpeg" srcSet={responsive.jpegSrcSet} sizes={responsive.sizes} />
      <img
        src={responsive.src}
        alt={alt}
        className={className}
        loading={loading}
        fetchPriority={fetchPriority}
        decoding={priority ? 'sync' : 'async'}
        {...imgProps}
      />
    </picture>
  )
}
