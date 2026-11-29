import { staticUrl } from '@/utils/staticUrl'

export type ResponsiveImage = {
  /** Default JPEG fallback (largest). */
  src: string
  webpSrcSet: string
  jpegSrcSet: string
  sizes: string
}

type Variant = { stem: string; widths: number[] }

/**
 * Known optimized hero/LCP assets under /images/farm/optimized/.
 * Originals stay in place for admin/content; UI prefers these variants.
 */
const VARIANTS: Record<string, Variant> = {
  '/images/farm/IMG_3924.jpg': { stem: 'IMG_3924', widths: [1280, 1920] },
  '/images/farm/20210602_130149.jpg': { stem: '20210602_130149', widths: [1280, 1920] },
  '/images/farm/IMG_9130.jpg': { stem: 'IMG_9130', widths: [1280, 1920] },
  '/images/farm/AEA8C771269A966E816D1F714AD4BE2D.JPG': { stem: 'AEA8C771', widths: [1280, 1920] },
  '/images/farm/image-farm/DC543FC904F0A78254E08248B5D588EC.JPG': {
    stem: 'DC543FC9',
    widths: [1280, 1920],
  },
  '/images/products/20260311_130334.jpg': { stem: 'store-hero', widths: [1280, 1600] },
}

const OPT = '/images/farm/optimized'

export const OG_SHARE_IMAGE = `${OPT}/og-share.jpg`

function normalizeKey(path: string): string {
  try {
    if (/^https?:\/\//i.test(path)) {
      const u = new URL(path)
      return u.pathname
    }
  } catch {
    /* keep as-is */
  }
  const stripped = path.replace(/^\/+/, '')
  return `/${stripped}`
}

export function resolveResponsiveImage(
  path: string,
  sizes = '100vw',
): ResponsiveImage | null {
  const key = normalizeKey(path)
  // Strip Vite base if somehow present
  const bare = key.replace(/^\/Omaru_Farm/, '')
  const variant = VARIANTS[bare] ?? VARIANTS[key]
  if (!variant) return null

  const webpParts = variant.widths.map(
    (w) => `${staticUrl(`${OPT}/${variant.stem}-${w}.webp`)} ${w}w`,
  )
  const jpegParts = variant.widths.map(
    (w) => `${staticUrl(`${OPT}/${variant.stem}-${w}.jpg`)} ${w}w`,
  )
  const largest = variant.widths[variant.widths.length - 1]
  return {
    src: staticUrl(`${OPT}/${variant.stem}-${largest}.jpg`),
    webpSrcSet: webpParts.join(', '),
    jpegSrcSet: jpegParts.join(', '),
    sizes,
  }
}

/** Prefer optimized path when available; otherwise original. */
export function bestImageSrc(path: string): string {
  return resolveResponsiveImage(path)?.src ?? staticUrl(path)
}
