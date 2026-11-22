import { useEffect, useState } from 'react'
import { Seo } from '@/components/site/Seo'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  BedDouble,
  CheckCircle2,
  Send,
  UtensilsCrossed,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { WhatsAppContactNote } from '@/components/site/WhatsAppContactNote'
import { apiUrl } from '@/utils/api'
import { staticUrl } from '@/utils/staticUrl'
import {
  DEFAULT_WHATSAPP_NUMBER,
  DEFAULT_WHATSAPP_SECONDARY_NUMBER,
  parseWhatsAppNumber,
} from '@/utils/whatsapp'

const GOLD_GRADIENT = 'linear-gradient(135deg, #775a19 0%, #c5a059 100%)'

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  show: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.62, delay, ease: [0.22, 1, 0.36, 1] as const },
  }),
}

const STEPS = [
  {
    title: 'Choose café or stay',
    body: 'Café tables and farm stays are booked directly on the website with live availability.',
  },
  {
    title: 'Complete on this site',
    body: 'Check dates, enter your details, and for stays pay securely with Stripe — no WhatsApp required.',
  },
  {
    title: 'We confirm your visit',
    body: 'Stay bookings confirm on payment. Café table requests are confirmed by our team shortly after.',
  },
] as const

export function BookPage() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [bookingDate, setBookingDate] = useState('')
  const [details, setDetails] = useState('')
  const [website, setWebsite] = useState('')
  const [businessNumber, setBusinessNumber] = useState(DEFAULT_WHATSAPP_NUMBER)
  const [secondaryNumber, setSecondaryNumber] = useState(DEFAULT_WHATSAPP_SECONDARY_NUMBER)
  const [submitState, setSubmitState] = useState<{ loading: boolean; message: string; error: string }>({
    loading: false,
    message: '',
    error: '',
  })

  useEffect(() => {
    const controller = new AbortController()
    fetch(apiUrl('/api/content/site-settings'), { signal: controller.signal })
      .then((res) => res.json())
      .then((data: unknown) => {
        if (!data || typeof data !== 'object') return
        const value = data as Record<string, unknown>
        if (value.whatsappUrl) {
          setBusinessNumber(parseWhatsAppNumber(String(value.whatsappUrl)))
        }
        if (value.whatsappSecondaryUrl) {
          setSecondaryNumber(parseWhatsAppNumber(String(value.whatsappSecondaryUrl)))
        }
      })
      .catch(() => {})
    return () => controller.abort()
  }, [])

  const resetForm = () => {
    setFullName('')
    setEmail('')
    setPhone('')
    setBookingDate('')
    setDetails('')
    setWebsite('')
    setSubmitState({ loading: false, message: '', error: '' })
  }

  const handleGroupSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitState({ loading: true, message: '', error: '' })

    const trimmedPhone = phone.trim()
    if (!trimmedPhone) {
      setSubmitState({
        loading: false,
        message: '',
        error: 'Please enter your phone number so we can reach you about your event.',
      })
      return
    }

    const detailText = details.trim()
    try {
      const res = await fetch(apiUrl('/api/bookings'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          bookingDate,
          message: `Phone: ${trimmedPhone}\nType: Group or event${detailText ? `\n\n${detailText}` : ''}`,
          source: 'book-page-group',
          website,
        }),
      })
      if (!res.ok) {
        const payload = await res.json().catch(() => null)
        throw new Error(payload?.message ?? 'Could not submit request')
      }

      setSubmitState({
        loading: false,
        message: 'Your group/event request is saved on the website. Our team will contact you shortly.',
        error: '',
      })
      setFullName('')
      setEmail('')
      setPhone('')
      setBookingDate('')
      setDetails('')
      setWebsite('')
    } catch (err) {
      setSubmitState({
        loading: false,
        message: '',
        error: err instanceof Error ? err.message : 'Could not submit request',
      })
    }
  }

  return (
    <>
      <Seo
        title="Book Now | Omaru Farm"
        description="Book a café table or farm stay directly on the Omaru Farm website — check availability and complete your booking online."
        path="/book"
        image="/images/farm/image-farm/IMG_0674.jpg"
      />

      <main className="bg-surface">
        <section className="bg-surface py-12 md:py-16">
          <div className="mx-auto max-w-[92vw] px-5 xl:max-w-6xl">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="font-body text-[0.68rem] font-semibold uppercase tracking-[0.38em] text-gold-deep">
                Plan your visit
              </p>
              <h1 className="mt-3 font-heading text-4xl font-semibold text-gold md:text-5xl">Book Now</h1>
              <p className="mt-3 max-w-2xl font-body text-base leading-relaxed text-stone md:text-lg">
                Book café tables and farm stays directly on this website — check availability and complete your
                booking without leaving the site.
              </p>
            </motion.div>
          </div>

          <div className="mx-auto mt-10 grid max-w-[92vw] gap-10 px-5 lg:grid-cols-[1fr_1.12fr] lg:gap-14 xl:max-w-6xl">
            <div className="flex flex-col gap-5">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <motion.article
                  className="group overflow-hidden rounded-xl border border-estate/8 bg-white/90 shadow-[0_8px_40px_rgba(26,18,8,0.06)] backdrop-blur-sm"
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, amount: 0.25 }}
                  custom={0.06}
                  variants={fadeUp}
                >
                  <div className="relative h-36 overflow-hidden">
                    <img
                      src={staticUrl('/images/farm/image-farm/IMG_0644.jpg')}
                      alt=""
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-charcoal/55 to-transparent" />
                    <div
                      className="absolute bottom-3 left-3 flex h-9 w-9 items-center justify-center rounded-lg shadow-sm"
                      style={{ background: GOLD_GRADIENT }}
                    >
                      <UtensilsCrossed className="h-4 w-4 text-white" aria-hidden />
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="font-heading text-base font-semibold text-charcoal">Café table</h3>
                    <p className="mt-1.5 font-body text-xs leading-relaxed text-stone">
                      Check seat availability and request a table online. Our team confirms shortly after.
                    </p>
                    <Link
                      to="/cafe#reserve"
                      className="mt-3 inline-flex items-center gap-1 font-body text-xs font-semibold uppercase tracking-[0.16em] text-gold-deep transition hover:text-gold"
                    >
                      Book a table <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </Link>
                  </div>
                </motion.article>

                <motion.article
                  className="group overflow-hidden rounded-xl border border-estate/8 bg-white/90 shadow-[0_8px_40px_rgba(26,18,8,0.06)] backdrop-blur-sm"
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, amount: 0.25 }}
                  custom={0.1}
                  variants={fadeUp}
                >
                  <div className="relative h-36 overflow-hidden">
                    <img
                      src={staticUrl('/images/farm/image-farm/Gemini_Generated_Image_f9njj4f9njj4f9nj.jpg')}
                      alt=""
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-charcoal/55 to-transparent" />
                    <div
                      className="absolute bottom-3 left-3 flex h-9 w-9 items-center justify-center rounded-lg shadow-sm"
                      style={{ background: GOLD_GRADIENT }}
                    >
                      <BedDouble className="h-4 w-4 text-white" aria-hidden />
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="font-heading text-base font-semibold text-charcoal">Farm stay</h3>
                    <p className="mt-1.5 font-body text-xs leading-relaxed text-stone">
                      Check live dates, see the quote, and pay securely with Stripe to confirm your stay.
                    </p>
                    <Link
                      to="/stay#book"
                      className="mt-3 inline-flex items-center gap-1 font-body text-xs font-semibold uppercase tracking-[0.16em] text-gold-deep transition hover:text-gold"
                    >
                      Book a stay <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </Link>
                  </div>
                </motion.article>
              </div>

              <motion.article
                className="rounded-xl border border-estate/8 bg-white/90 p-6 shadow-[0_8px_40px_rgba(26,18,8,0.06)] backdrop-blur-sm md:p-7"
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.25 }}
                custom={0.14}
                variants={fadeUp}
              >
                <p className="font-body text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-gold">
                  How it works
                </p>
                <ol className="mt-5 space-y-5">
                  {STEPS.map((step, idx) => (
                    <li key={step.title} className="flex gap-4">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-body text-xs font-bold text-white shadow-sm"
                        style={{ background: GOLD_GRADIENT }}
                      >
                        {idx + 1}
                      </span>
                      <div>
                        <p className="font-heading text-sm font-semibold text-charcoal">{step.title}</p>
                        <p className="mt-1 font-body text-xs leading-relaxed text-stone">{step.body}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </motion.article>

              <motion.div
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.25 }}
                custom={0.18}
                variants={fadeUp}
              >
                <WhatsAppContactNote
                  businessNumber={businessNumber}
                  secondaryNumber={secondaryNumber}
                  pageLabel="Book"
                />
              </motion.div>
            </div>

            <motion.div
              className="rounded-xl border border-estate/10 bg-white p-7 shadow-[0_16px_56px_rgba(26,18,8,0.08)] md:p-9 lg:sticky lg:top-24 lg:self-start"
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.2 }}
              custom={0.04}
              variants={fadeUp}
            >
              {submitState.message ? (
                <div className="flex flex-col items-center justify-center py-10 text-center md:py-14">
                  <div
                    className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl shadow-md"
                    style={{ background: GOLD_GRADIENT }}
                  >
                    <CheckCircle2 className="h-7 w-7 text-white" aria-hidden />
                  </div>
                  <p className="font-heading text-2xl font-semibold text-charcoal">Request saved</p>
                  <p className="mx-auto mt-3 max-w-sm font-body text-sm leading-relaxed text-stone">
                    {submitState.message}
                  </p>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="mt-6 font-body text-xs font-semibold uppercase tracking-[0.18em] text-gold-deep transition hover:text-gold"
                  >
                    Send another request
                  </button>
                </div>
              ) : (
                <>
                  <div className="mb-7 border-b border-parchment/50 pb-6">
                    <p className="font-body text-[0.65rem] font-semibold uppercase tracking-[0.26em] text-gold">
                      Group or event
                    </p>
                    <h2 className="mt-2 font-heading text-xl font-semibold text-charcoal md:text-2xl">
                      Larger gatherings
                    </h2>
                    <p className="mt-2 font-body text-sm text-stone">
                      For groups and events, send a request here. Café tables and stays use the dedicated online booking
                      pages.
                    </p>
                  </div>

                  <form className="space-y-6" onSubmit={handleGroupSubmit}>
                    <div className="grid gap-6 sm:grid-cols-2">
                      <label className="block">
                        <span className="font-body text-[0.64rem] font-semibold uppercase tracking-[0.26em] text-stone">
                          Full name
                        </span>
                        <input
                          className="field mt-2 w-full"
                          placeholder="E.g. James Alexander"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          required
                          autoComplete="name"
                        />
                      </label>
                      <label className="block">
                        <span className="font-body text-[0.64rem] font-semibold uppercase tracking-[0.26em] text-stone">
                          Email
                        </span>
                        <input
                          className="field mt-2 w-full"
                          placeholder="james@example.com"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          autoComplete="email"
                        />
                      </label>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2">
                      <label className="block">
                        <span className="font-body text-[0.64rem] font-semibold uppercase tracking-[0.26em] text-stone">
                          Phone number
                        </span>
                        <input
                          className="field mt-2 w-full"
                          placeholder="+61 400 000 000"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          required
                          autoComplete="tel"
                        />
                      </label>
                      <label className="block">
                        <span className="font-body text-[0.64rem] font-semibold uppercase tracking-[0.26em] text-stone">
                          Preferred date
                        </span>
                        <input
                          className="field mt-2 w-full"
                          type="date"
                          value={bookingDate}
                          onChange={(e) => setBookingDate(e.target.value)}
                          required
                        />
                      </label>
                    </div>

                    <input
                      className="hidden"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      aria-hidden="true"
                    />

                    <label className="block">
                      <span className="font-body text-[0.64rem] font-semibold uppercase tracking-[0.26em] text-stone">
                        Event details
                      </span>
                      <textarea
                        className="field mt-2 min-h-28 w-full resize-y"
                        placeholder="Tell us about your group, event, or special request…"
                        value={details}
                        onChange={(e) => setDetails(e.target.value)}
                      />
                    </label>

                    <div className="flex flex-wrap gap-3 text-xs">
                      <Link
                        to="/cafe#reserve"
                        className="inline-flex items-center gap-1 font-semibold uppercase tracking-[0.14em] text-gold-deep hover:text-gold"
                      >
                        Café booking <ArrowRight className="h-3 w-3" aria-hidden />
                      </Link>
                      <Link
                        to="/stay#book"
                        className="inline-flex items-center gap-1 font-semibold uppercase tracking-[0.14em] text-gold-deep hover:text-gold"
                      >
                        Stay booking <ArrowRight className="h-3 w-3" aria-hidden />
                      </Link>
                    </div>

                    <Button
                      type="submit"
                      className="h-12 w-full gap-2 text-sm font-semibold tracking-wide"
                      disabled={submitState.loading}
                    >
                      {submitState.loading ? (
                        'Submitting…'
                      ) : (
                        <>
                          <Send className="h-4 w-4" aria-hidden />
                          Submit event request
                        </>
                      )}
                    </Button>

                    {submitState.error ? (
                      <p className="text-center text-sm text-red-600">{submitState.error}</p>
                    ) : null}
                  </form>
                </>
              )}
            </motion.div>
          </div>
        </section>
      </main>
    </>
  )
}
