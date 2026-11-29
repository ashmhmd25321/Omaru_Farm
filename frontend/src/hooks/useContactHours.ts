import { useEffect, useState } from 'react'
import { apiUrl } from '@/utils/api'

export type ContactHours = {
  hoursCafe: string
  hoursStore: string
  hoursTours: string
  addressLine1: string
  addressLine2: string
}

const FALLBACK: ContactHours = {
  hoursCafe: 'Fri: 11am-2pm & 5-8pm · Sat-Sun: 11am-9pm',
  hoursStore: 'Mon-Sun: 9am-5pm',
  hoursTours: 'By appointment',
  addressLine1: '776 Ventnor Road, Ventnor',
  addressLine2: 'Phillip Island VIC 3922',
}

/**
 * CMS / MySQL sometimes stores en-dashes that arrive as `` or mojibake.
 * Normalise to plain ASCII hyphens and middots so Visit Us stays readable.
 */
export function sanitizeHoursText(value: string): string {
  return String(value ?? '')
    .replace(/\uFFFD/g, '-')
    .replace(/â€“|â€”|Ã¢â‚¬â€œ|Ã¢â‚¬â€/g, '-')
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .replace(/\u00B7|\u2022|\u2023/g, '·')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

export function useContactHours() {
  const [hours, setHours] = useState<ContactHours>(FALLBACK)

  useEffect(() => {
    const controller = new AbortController()
    fetch(apiUrl('/api/content/contact'), { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || typeof data !== 'object') return
        const row = data as Record<string, unknown>
        setHours({
          hoursCafe: sanitizeHoursText(String(row.hoursCafe ?? FALLBACK.hoursCafe)),
          hoursStore: sanitizeHoursText(String(row.hoursStore ?? FALLBACK.hoursStore)),
          hoursTours: sanitizeHoursText(String(row.hoursTours ?? FALLBACK.hoursTours)),
          addressLine1: String(row.addressLine1 ?? FALLBACK.addressLine1),
          addressLine2: String(row.addressLine2 ?? FALLBACK.addressLine2),
        })
      })
      .catch(() => {})
    return () => controller.abort()
  }, [])

  return hours
}

/** Split café hours string on · or newlines for multi-line display. */
export function cafeHoursLines(hoursCafe: string): string[] {
  return sanitizeHoursText(hoursCafe)
    .split(/\s*[·|]\s*|\n+/)
    .map((s) => s.trim())
    .filter(Boolean)
}
