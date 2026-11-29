import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiUrl } from '@/utils/api'
import { productImageUrl } from '@/utils/productImage'

export type SitePromotion = {
  id: number
  kind: string
  placement: string
  title: string
  subtitle: string
  body: string
  image: string
  ctaLabel: string
  ctaHref: string
  startsAt: string | null
  endsAt: string | null
}

export function PromotionsStrip({ placement }: { placement: 'home' | 'cafe' | 'store' }) {
  const [items, setItems] = useState<SitePromotion[]>([])

  useEffect(() => {
    const controller = new AbortController()
    fetch(apiUrl(`/api/content/promotions?placement=${placement}`), { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : []))
      .then((rows) => {
        if (Array.isArray(rows)) setItems(rows as SitePromotion[])
      })
      .catch(() => {})
    return () => controller.abort()
  }, [placement])

  if (!items.length) return null

  return (
    <section className="border-y border-parchment bg-surface">
      <div className="mx-auto max-w-[92vw] space-y-6 px-5 py-12 md:py-16">
        <p className="font-body text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-gold">
          Happening at Omaru
        </p>
        <div className="grid gap-8 md:grid-cols-2">
          {items.map((item) => {
            const href = item.ctaHref.trim()
            const label = item.ctaLabel.trim() || 'Find out more'
            const isInternal = href.startsWith('/')
            return (
              <article key={item.id} className="grid gap-4 sm:grid-cols-[minmax(0,140px)_1fr] sm:items-start">
                {item.image ? (
                  <img
                    src={productImageUrl(item.image)}
                    alt=""
                    className="aspect-[4/5] w-full max-w-[140px] object-cover"
                  />
                ) : (
                  <div className="hidden aspect-[4/5] max-w-[140px] bg-parchment/60 sm:block" aria-hidden />
                )}
                <div>
                  <p className="font-body text-[0.6rem] font-semibold uppercase tracking-[0.22em] text-stone">
                    {item.kind}
                  </p>
                  <h3 className="mt-1 font-heading text-2xl text-charcoal">{item.title}</h3>
                  {item.subtitle ? <p className="mt-1 text-sm text-bark">{item.subtitle}</p> : null}
                  {item.body ? (
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-stone">{item.body}</p>
                  ) : null}
                  {href ? (
                    <p className="mt-3">
                      {isInternal ? (
                        <Link to={href} className="text-sm font-semibold text-gold-deep underline-offset-2 hover:underline">
                          {label}
                        </Link>
                      ) : (
                        <a
                          href={href}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sm font-semibold text-gold-deep underline-offset-2 hover:underline"
                        >
                          {label}
                        </a>
                      )}
                    </p>
                  ) : null}
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
