import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { AtSign, Clock3, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { mainNavItems } from '@/constants/siteNav'
import { cafeHoursLines, useContactHours } from '@/hooks/useContactHours'
import {
  ENQUIRY_PHONE_DISPLAY,
  ENQUIRY_PHONE_TEL,
} from '@/components/site/EnquiryPhone'
import { staticUrl } from '@/utils/staticUrl'
import {
  buildWhatsAppUrl,
  DEFAULT_WHATSAPP_NUMBER,
  DEFAULT_WHATSAPP_SECONDARY_NUMBER,
  formatEnquiryNumber,
} from '@/utils/whatsapp'

export function SiteFooter() {
  const currentYear = useMemo(() => new Date().getFullYear(), [])
  const contact = useContactHours()
  const cafeLines = cafeHoursLines(contact.hoursCafe)

  return (
    <footer className="border-t border-parchment bg-white">
      <div className="mx-auto max-w-[92vw] px-5 py-14 md:py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-10">

          {/* Brand */}
          <div className="lg:col-span-4">
            <Link to="/" className="inline-flex items-center gap-3">
              <img
                src={staticUrl('/images/farm/omaru-logo.png')}
                alt="Omaru Farm logo"
                className="h-12 w-12"
              />
              <span className="font-heading text-2xl text-charcoal">
                Omaru <span className="text-gold">Farm</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-stone">
              A premium farm-to-table destination on Phillip Island — seasonal produce, breathtaking views, thoughtful hospitality, and quiet luxury rooted in the land.
            </p>
            <p className="mt-3 text-xs font-medium uppercase tracking-widest text-gold">
              "Omaru" — A Beautiful View
            </p>
          </div>

          {/* Explore */}
          <div className="lg:col-span-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-bark">Explore</p>
            <ul className="mt-5 space-y-3">
              {mainNavItems.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-sm text-stone transition hover:text-gold"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Visit */}
          <div className="lg:col-span-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-bark">Visit Us</p>
            <address className="mt-5 space-y-4 not-italic">
              <p className="flex gap-2.5 text-sm leading-relaxed text-stone">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                <span>
                  {contact.addressLine1}
                  <br />
                  {contact.addressLine2}
                </span>
              </p>
              <div className="flex gap-2.5 text-sm text-stone">
                <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="font-medium text-bark">Café</p>
                  {cafeLines.length ? cafeLines.map((line) => <p key={line}>{line}</p>) : <p>{contact.hoursCafe}</p>}
                  <p className="mt-2 font-medium text-bark">Farm Store</p>
                  <p>{contact.hoursStore}</p>
                </div>
              </div>
            </address>
          </div>

          {/* Connect */}
          <div className="lg:col-span-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-bark">Connect</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <a
                href="mailto:Omarufarmcafe@gmail.com"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-parchment bg-white text-gold transition hover:border-gold/50 hover:shadow-sm"
                aria-label="Email"
              >
                <Mail className="h-4 w-4" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-parchment bg-white text-gold transition hover:border-gold/50 hover:shadow-sm"
                aria-label="Instagram"
              >
                <AtSign className="h-4 w-4" />
              </a>
            </div>
            <div className="mt-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-bark">Enquiries</p>
              <a
                href={ENQUIRY_PHONE_TEL}
                className="mt-3 inline-flex items-center gap-2.5 text-sm text-stone transition hover:text-gold"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-parchment text-gold">
                  <Phone className="h-3.5 w-3.5" aria-hidden />
                </span>
                {ENQUIRY_PHONE_DISPLAY}
              </a>
              <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.28em] text-bark">WhatsApp</p>
              <ul className="mt-3 space-y-2.5">
                {[DEFAULT_WHATSAPP_NUMBER, DEFAULT_WHATSAPP_SECONDARY_NUMBER].map((number) => (
                  <li key={number}>
                    <a
                      href={buildWhatsAppUrl(number, 'Hello Omaru Farm, I have a question from your website.')}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2.5 text-sm text-stone transition hover:text-gold"
                    >
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-parchment text-gold">
                        <MessageCircle className="h-3.5 w-3.5" aria-hidden />
                      </span>
                      {formatEnquiryNumber(number)}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <p className="mt-8 text-[11px] font-semibold uppercase tracking-[0.28em] text-bark">Legal</p>
            <ul className="mt-4 space-y-2 text-sm text-stone">
              <li>
                <Link to="/terms" className="transition hover:text-gold">Terms of use</Link>
              </li>
              <li>
                <Link to="/privacy" className="transition hover:text-gold">Privacy policy</Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-parchment bg-zinc-50/80">
        <div className="mx-auto flex max-w-[92vw] flex-col gap-2 px-5 py-4 text-xs text-stone md:flex-row md:items-center md:justify-between">
          <p>© {currentYear} Omaru Farm. All rights reserved.</p>
          <p className="font-medium uppercase tracking-widest text-gold">Phillip Island, Victoria</p>
        </div>
      </div>
    </footer>
  )
}
