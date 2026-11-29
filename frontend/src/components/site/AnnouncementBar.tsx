import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiUrl } from '@/utils/api'

type Announcement = {
  enabled: boolean
  text: string
  linkLabel: string
  linkHref: string
}

export function AnnouncementBar() {
  const [announcement, setAnnouncement] = useState<Announcement | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetch(apiUrl('/api/content/announcement'), { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && typeof data === 'object') setAnnouncement(data as Announcement)
      })
      .catch(() => {})
    return () => controller.abort()
  }, [])

  if (!announcement?.enabled || !announcement.text.trim()) return null

  const href = announcement.linkHref.trim()
  const label = announcement.linkLabel.trim() || 'Learn more'
  const isInternal = href.startsWith('/')

  return (
    <div className="border-b border-gold/25 bg-charcoal text-center text-sm text-white">
      <div className="mx-auto flex max-w-[92vw] flex-wrap items-center justify-center gap-x-3 gap-y-1 px-5 py-2.5">
        <p className="font-body text-[0.8rem] leading-snug tracking-wide">{announcement.text}</p>
        {href ? (
          isInternal ? (
            <Link to={href} className="font-semibold text-gold underline-offset-2 hover:underline">
              {label}
            </Link>
          ) : (
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-gold underline-offset-2 hover:underline"
            >
              {label}
            </a>
          )
        ) : null}
      </div>
    </div>
  )
}
