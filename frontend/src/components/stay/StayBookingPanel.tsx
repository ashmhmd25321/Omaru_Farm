import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js'
import { loadStripe, type Stripe } from '@stripe/stripe-js'
import { CalendarDays, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { apiUrl } from '@/utils/api'
import { EnquiryPhoneLink } from '@/components/site/EnquiryPhone'
import { formatEnquiryNumber } from '@/utils/whatsapp'
import { cn } from '@/lib/utils'
import { useCustomerAuth } from '@/context/CustomerAuthContext'

type Property = {
  id: number
  slug?: string
  name: string
  nightlyRate: number
  minNights: number
  maxGuests: number
  cleaningFee: number
}

/** Map Stay CMS listing slug → commerce property slug when names differ. */
const LISTING_TO_PROPERTY_SLUG: Record<string, string> = {
  daisy: 'daisy',
  daphne: 'daphne',
  'glass-pavilion': 'daisy',
  'heritage-stone-cottage': 'daphne',
  'rose-by-omaru-farm': 'rose',
  rose: 'rose',
  'jasmine-by-omaru-farm': 'jasmine',
  jasmine: 'jasmine',
}

function resolveProperty(
  properties: Property[],
  opts: { id?: number; name?: string; slug?: string },
): Property | undefined {
  if (opts.id) {
    const byId = properties.find((p) => p.id === opts.id)
    if (byId) return byId
  }
  const rawSlug = String(opts.slug ?? '')
    .trim()
    .toLowerCase()
  if (rawSlug) {
    const mapped = LISTING_TO_PROPERTY_SLUG[rawSlug] ?? rawSlug
    const bySlug =
      properties.find((p) => String(p.slug ?? '').toLowerCase() === mapped) ||
      properties.find((p) => String(p.slug ?? '').toLowerCase() === rawSlug) ||
      properties.find((p) => mapped.length >= 3 && String(p.slug ?? '').toLowerCase().includes(mapped))
    if (bySlug) return bySlug
    // Legacy cabin slugs still named Daisy/Daphne on older Contabo rows
    if (mapped === 'daisy') {
      const daisy = properties.find((p) => /^daisy$/i.test(p.name) || /glass.?pavilion/i.test(String(p.slug ?? '')))
      if (daisy) return daisy
    }
    if (mapped === 'daphne') {
      const daphne = properties.find(
        (p) => /^daphne$/i.test(p.name) || /heritage|stone.?cottage/i.test(String(p.slug ?? '')),
      )
      if (daphne) return daphne
    }
  }
  const fullName = String(opts.name ?? '').trim().toLowerCase()
  if (!fullName) return undefined
  const exact = properties.find((p) => p.name.toLowerCase() === fullName)
  if (exact) return exact
  // "Rose by Omaru Farm" → match property whose name starts with "Rose"
  const head = fullName.split(/\s+by\s+/)[0]?.trim() || fullName.split(/\s+/)[0]
  if (head && head.length >= 3) {
    const byHead =
      properties.find((p) => p.name.toLowerCase() === head) ||
      properties.find((p) => p.name.toLowerCase().startsWith(head)) ||
      properties.find((p) => p.name.toLowerCase().includes(head))
    if (byHead) return byHead
  }
  return undefined
}

type AvailabilityBlock = { startDate: string; endDate: string; source: string }

function toISODate(d: Date) {
  const y = d.getFullYear()
  const m = `${d.getMonth() + 1}`.padStart(2, '0')
  const day = `${d.getDate()}`.padStart(2, '0')
  return `${y}-${m}-${day}`
}

function formatBlockRange(block: AvailabilityBlock) {
  const start = String(block.startDate).slice(0, 10)
  const end = String(block.endDate).slice(0, 10)
  const source = block.source ? ` (${block.source})` : ''
  return `${start} → ${end}${source}`
}

function StayPayForm({
  total,
  bookingId,
  bookingNumber,
  onPaid,
}: {
  total: number
  bookingId: number
  bookingNumber: string
  onPaid: () => void
}) {
  const stripe = useStripe()
  const elements = useElements()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!stripe || !elements) return
    setBusy(true)
    setError('')
    const result = await stripe.confirmPayment({
      elements,
      redirect: 'if_required',
      confirmParams: {
        return_url: `${window.location.origin}/account?paid=1&stay=${encodeURIComponent(bookingNumber)}`,
      },
    })
    if (result.error) {
      setBusy(false)
      setError(result.error.message ?? 'Payment failed')
      return
    }
    try {
      const piId = typeof result.paymentIntent?.id === 'string' ? result.paymentIntent.id : ''
      if (piId) {
        const res = await fetch(apiUrl('/api/stays/confirm-payment-intent'), {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bookingId, paymentIntentId: piId }),
        })
        const data = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(data.message ?? 'Could not confirm payment status')
      }
      onPaid()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not confirm payment status')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <PaymentElement />
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <Button type="submit" disabled={busy || !stripe} className="w-full">
        {busy ? 'Processing…' : `Pay $${total.toFixed(2)} AUD`}
      </Button>
      <p className="text-center text-xs text-stone">
        Secured by Stripe. Your bank may ask for a one-time code (3D Secure) when required.
      </p>
    </form>
  )
}

export type StayBookingPanelProps = {
  /** Match property by display name from Stay page listings */
  initialPropertyName?: string
  initialPropertyId?: number
  /** Stay CMS listing slug (e.g. rose-by-omaru-farm) */
  initialPropertySlug?: string
  /** Keep parent stay CTA state in sync when guest changes the dropdown */
  onPropertyChange?: (name: string, id: number) => void
  /** When true, omit outer section chrome (Stay page provides heading) */
  embedded?: boolean
  whatsappNumber?: string
  whatsappSecondary?: string
  className?: string
}

export function StayBookingPanel({
  initialPropertyName,
  initialPropertyId,
  initialPropertySlug,
  onPropertyChange,
  embedded = false,
  whatsappNumber,
  whatsappSecondary,
  className,
}: StayBookingPanelProps) {
  const { user } = useCustomerAuth()
  const today = useMemo(() => toISODate(new Date()), [])
  const [properties, setProperties] = useState<Property[]>([])
  const [propertyId, setPropertyId] = useState<number | ''>('')
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState('2')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [quote, setQuote] = useState<{
    total: number
    nights: number
    nightlyRate: number
    cleaningFee: number
  } | null>(null)
  const [quoteLoading, setQuoteLoading] = useState(false)
  const [clientSecret, setClientSecret] = useState('')
  const [bookingId, setBookingId] = useState(0)
  const [bookingNumber, setBookingNumber] = useState('')
  const [payTotal, setPayTotal] = useState(0)
  const [stripePromise, setStripePromise] = useState<Promise<Stripe | null> | null>(null)
  const [checkoutEnabled, setCheckoutEnabled] = useState(true)
  const [confirmedBooking, setConfirmedBooking] = useState('')
  const [confirmedEmail, setConfirmedEmail] = useState('')
  const [error, setError] = useState('')
  const [checkoutBusy, setCheckoutBusy] = useState(false)
  const [blocks, setBlocks] = useState<AvailabilityBlock[]>([])
  const [availabilityLoading, setAvailabilityLoading] = useState(false)

  const selectedProperty = useMemo(
    () => properties.find((p) => p.id === propertyId) ?? null,
    [properties, propertyId],
  )

  useEffect(() => {
    if (!user) return
    setFullName((current) => current || user.fullName || '')
    setEmail((current) => current || user.email || '')
    setPhone((current) => current || user.phone || '')
  }, [user])

  useEffect(() => {
    fetch(apiUrl('/api/properties'))
      .then((r) => r.json())
      .then((rows) => {
        if (!Array.isArray(rows)) return
        setProperties(rows as Property[])
      })
      .catch(() => undefined)
    fetch(apiUrl('/api/commerce/config'))
      .then((r) => r.json())
      .then((cfg: { publishableKey?: string; checkoutEnabled?: boolean }) => {
        setCheckoutEnabled(cfg.checkoutEnabled !== false)
        if (cfg.publishableKey) setStripePromise(loadStripe(cfg.publishableKey))
      })
      .catch(() => undefined)
  }, [])

  // Prefill from parent CTAs / first property only when those inputs change —
  // never re-assert on propertyId, or the dropdown cannot leave the default.
  useEffect(() => {
    if (properties.length === 0) return
    const preferred = resolveProperty(properties, {
      id: initialPropertyId,
      name: initialPropertyName,
      slug: initialPropertySlug,
    })
    if (preferred) {
      setPropertyId(preferred.id)
      return
    }
    setPropertyId((current) => (current === '' ? properties[0].id : current))
  }, [properties, initialPropertyId, initialPropertyName, initialPropertySlug])

  useEffect(() => {
    if (!propertyId) return
    setAvailabilityLoading(true)
    fetch(apiUrl(`/api/properties/${propertyId}/availability`))
      .then((r) => r.json())
      .then((data) => setBlocks(Array.isArray(data.blocks) ? data.blocks : []))
      .catch(() => setBlocks([]))
      .finally(() => setAvailabilityLoading(false))
  }, [propertyId])

  useEffect(() => {
    if (!propertyId || !checkIn || !checkOut) {
      setQuote(null)
      return
    }
    if (checkOut <= checkIn) {
      setQuote(null)
      setError('Check-out must be after check-in.')
      return
    }
    const controller = new AbortController()
    setQuoteLoading(true)
    fetch(apiUrl('/api/stays/quote'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({ propertyId, checkIn, checkOut, guests: Number(guests) }),
    })
      .then(async (r) => {
        const data = await r.json()
        if (!r.ok) throw new Error(data.message ?? 'Those dates are unavailable')
        setQuote(data)
        setError('')
      })
      .catch((e) => {
        if (controller.signal.aborted) return
        setQuote(null)
        setError(e instanceof Error ? e.message : 'Could not check availability')
      })
      .finally(() => {
        if (!controller.signal.aborted) setQuoteLoading(false)
      })
    return () => controller.abort()
  }, [propertyId, checkIn, checkOut, guests])

  const resetForNewBooking = () => {
    setClientSecret('')
    setConfirmedBooking('')
    setConfirmedEmail('')
    setBookingId(0)
    setBookingNumber('')
    setPayTotal(0)
    setError('')
  }

  const checkout = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setCheckoutBusy(true)
    try {
      const res = await fetch(apiUrl('/api/stays/checkout'), {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyId,
          checkIn,
          checkOut,
          guests: Number(guests),
          fullName,
          email,
          phone,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.message ?? 'Checkout failed')
        return
      }
      setClientSecret(data.clientSecret)
      setPayTotal(Number(data.total))
      setBookingId(Number(data.bookingId ?? 0))
      setBookingNumber(String(data.bookingNumber ?? ''))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed')
    } finally {
      setCheckoutBusy(false)
    }
  }

  const whatsappDisplay = whatsappNumber ? formatEnquiryNumber(whatsappNumber) : ''
  const secondaryDisplay = whatsappSecondary ? formatEnquiryNumber(whatsappSecondary) : ''
  const maxGuests = selectedProperty?.maxGuests ?? 12
  const minNights = selectedProperty?.minNights ?? 1

  const body = (
    <div className={cn(embedded ? 'mx-auto max-w-2xl' : 'mx-auto max-w-3xl', className)}>
      {!embedded ? (
        <>
          <p className="text-xs uppercase tracking-[0.28em] text-gold/75">Book direct</p>
          <h2 className="mt-3 font-heading text-4xl text-charcoal">Reserve your stay</h2>
          <p className="mt-3 text-sm text-stone">
            Check live availability and pay securely on this website. Calendars sync with Airbnb / Booking.com
            block-outs.
          </p>
        </>
      ) : null}

      {!checkoutEnabled ? (
        <p className="mt-6 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          Online stay checkout is temporarily unavailable. Please call{' '}
          <EnquiryPhoneLink label="" showIcon={false} className="inline font-semibold text-gold-deep" /> to book.
        </p>
      ) : null}

      {confirmedBooking ? (
        <div className="mt-8 rounded-sm bg-white px-6 py-12 text-center shadow-[0_8px_40px_rgba(26,18,8,0.06)]">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50">
            <CheckCircle2 className="h-7 w-7 text-emerald-700" aria-hidden />
          </div>
          <p className="font-heading text-2xl font-semibold text-charcoal">Stay confirmed</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-stone">
            Booking <span className="font-semibold text-charcoal">{confirmedBooking}</span> is paid.
            {confirmedEmail ? (
              <>
                {' '}
                A confirmation email was sent to{' '}
                <span className="font-semibold text-charcoal break-all">{confirmedEmail}</span>
                {' '}— check that inbox (and spam).
              </>
            ) : (
              <> A confirmation email will follow.</>
            )}{' '}
            You can also view the stay in My account.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button asChild>
              <Link
                to={`/account?paid=1&stay=${encodeURIComponent(confirmedBooking)}${
                  confirmedEmail ? `&email=${encodeURIComponent(confirmedEmail)}` : ''
                }`}
              >
                View in My account
              </Link>
            </Button>
            <Button type="button" variant="outline" onClick={resetForNewBooking}>
              Book another stay
            </Button>
          </div>
        </div>
      ) : null}

      {!confirmedBooking && !clientSecret && checkoutEnabled ? (
        <form
          onSubmit={checkout}
          className={cn(
            'mt-8 grid gap-4 sm:grid-cols-2',
            embedded && 'rounded-sm bg-white p-6 shadow-[0_8px_40px_rgba(26,18,8,0.06)] md:p-8',
          )}
        >
          <label className="block sm:col-span-2">
            <span className="mb-1.5 block text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-stone">
              Property
            </span>
            <select
              className="field w-full"
              value={propertyId}
              onChange={(e) => {
                const nextId = Number(e.target.value)
                setPropertyId(nextId)
                const next = properties.find((p) => p.id === nextId)
                if (next) onPropertyChange?.(next.name, next.id)
                setClientSecret('')
                setError('')
              }}
              required
            >
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — from ${Number(p.nightlyRate).toFixed(0)}/night · min {p.minNights} nights
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-stone">
              Check-in
            </span>
            <input
              className="field w-full"
              type="date"
              required
              min={today}
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-stone">
              Check-out
            </span>
            <input
              className="field w-full"
              type="date"
              required
              min={checkIn || today}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-stone">
              Guests
            </span>
            <select
              className="field w-full"
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              required
            >
              {Array.from({ length: maxGuests }, (_, i) => i + 1).map((n) => (
                <option key={n} value={String(n)}>
                  {n} {n === 1 ? 'guest' : 'guests'}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-end">
            <p className="pb-2 text-xs text-stone">
              {selectedProperty
                ? `Minimum stay ${minNights} night${minNights === 1 ? '' : 's'} · up to ${maxGuests} guests`
                : 'Select a property to see stay rules'}
            </p>
          </div>

          <label className="block sm:col-span-2">
            <span className="mb-1.5 block text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-stone">
              Full name
            </span>
            <input
              className="field w-full"
              placeholder="Your full name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              autoComplete="name"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-stone">
              Email
            </span>
            <input
              className="field w-full"
              type="email"
              placeholder="you@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-stone">
              Phone
            </span>
            <input
              className="field w-full"
              placeholder="Mobile number"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="tel"
            />
          </label>

          <div className="sm:col-span-2 space-y-2 rounded-md border border-parchment/80 bg-surface-low/60 px-3 py-3">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-stone">
              <CalendarDays className="h-3.5 w-3.5 text-gold" aria-hidden />
              Availability
            </p>
            {availabilityLoading ? (
              <p className="text-xs text-stone">Loading calendar blocks…</p>
            ) : blocks.length === 0 ? (
              <p className="text-xs text-stone">No block-outs loaded for this property right now.</p>
            ) : (
              <ul className="space-y-1 text-xs text-stone">
                {blocks.slice(0, 6).map((b) => (
                  <li key={`${b.startDate}-${b.endDate}-${b.source}`}>Unavailable: {formatBlockRange(b)}</li>
                ))}
                {blocks.length > 6 ? <li>…and {blocks.length - 6} more blocked windows</li> : null}
              </ul>
            )}
            {quoteLoading ? <p className="text-sm text-stone">Checking your dates…</p> : null}
            {quote && !quoteLoading ? (
              <p className="text-sm text-charcoal">
                {quote.nights} nights × ${Number(quote.nightlyRate).toFixed(2)} + $
                {Number(quote.cleaningFee).toFixed(2)} cleaning ={' '}
                <strong className="text-gold-deep">${Number(quote.total).toFixed(2)} AUD</strong>
              </p>
            ) : null}
          </div>

          {error ? <p className="sm:col-span-2 text-sm text-red-600">{error}</p> : null}

          <Button
            type="submit"
            className="sm:col-span-2"
            disabled={!quote || !stripePromise || checkoutBusy || quoteLoading}
          >
            {checkoutBusy ? 'Starting checkout…' : 'Continue to secure payment'}
          </Button>
          {!stripePromise ? (
            <p className="sm:col-span-2 text-xs text-stone">
              Payments are not configured yet. Please call{' '}
              <EnquiryPhoneLink label="" showIcon={false} className="inline font-semibold text-gold-deep" /> to book.
            </p>
          ) : null}
          <p className="sm:col-span-2 text-center text-xs text-stone">
            Questions before booking? Call{' '}
            <EnquiryPhoneLink label="" showIcon={false} className="inline font-semibold text-gold-deep" />
            {whatsappDisplay ? (
              <>
                {' '}
                or WhatsApp{' '}
                <a
                  className="font-semibold text-[#128C7E] underline-offset-2 hover:underline"
                  href={`https://wa.me/${whatsappNumber}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {whatsappDisplay}
                </a>
                {secondaryDisplay && whatsappSecondary && whatsappSecondary !== whatsappNumber ? (
                  <>
                    {' '}
                    /{' '}
                    <a
                      className="font-semibold text-[#128C7E] underline-offset-2 hover:underline"
                      href={`https://wa.me/${whatsappSecondary}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {secondaryDisplay}
                    </a>
                  </>
                ) : null}
              </>
            ) : null}
          </p>
        </form>
      ) : null}

      {!confirmedBooking && clientSecret && stripePromise ? (
        <div
          className={cn(
            'mt-8 rounded-sm border border-parchment bg-white p-5 md:p-8',
            embedded && 'shadow-[0_8px_40px_rgba(26,18,8,0.06)]',
          )}
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-stone">Secure payment</p>
              <p className="mt-1 text-sm text-charcoal">
                {bookingNumber ? (
                  <>
                    Booking <strong>{bookingNumber}</strong> ·{' '}
                  </>
                ) : null}
                Pay <strong>${payTotal.toFixed(2)} AUD</strong>
              </p>
            </div>
            <Button type="button" variant="outline" onClick={() => setClientSecret('')}>
              Change dates
            </Button>
          </div>
          <Elements stripe={stripePromise} options={{ clientSecret }}>
            <StayPayForm
              total={payTotal}
              bookingId={bookingId}
              bookingNumber={bookingNumber}
              onPaid={() => {
                setConfirmedBooking(bookingNumber || 'confirmed')
                setConfirmedEmail(email.trim())
                setClientSecret('')
              }}
            />
          </Elements>
        </div>
      ) : null}
    </div>
  )

  if (embedded) return body

  return <section className="border-t border-parchment bg-surface px-5 py-16">{body}</section>
}
