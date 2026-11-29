import { Phone } from 'lucide-react'
import {
  DEFAULT_WHATSAPP_SECONDARY_NUMBER,
  formatEnquiryNumber,
} from '@/utils/whatsapp'
import { cn } from '@/lib/utils'

/** Primary enquiry mobile — 0476 302 477 */
export const ENQUIRY_PHONE_DIGITS = DEFAULT_WHATSAPP_SECONDARY_NUMBER
export const ENQUIRY_PHONE_DISPLAY = formatEnquiryNumber(ENQUIRY_PHONE_DIGITS)
export const ENQUIRY_PHONE_TEL = `tel:+${ENQUIRY_PHONE_DIGITS}`

type EnquiryPhoneLinkProps = {
  className?: string
  /** Prefixed label, e.g. "Enquiries" */
  label?: string
  showIcon?: boolean
  tone?: 'default' | 'light' | 'gold'
}

export function EnquiryPhoneLink({
  className,
  label = 'Enquiries',
  showIcon = true,
  tone = 'default',
}: EnquiryPhoneLinkProps) {
  const toneClass =
    tone === 'light'
      ? 'text-white/85 hover:text-white'
      : tone === 'gold'
        ? 'text-gold-deep hover:text-gold'
        : 'text-stone hover:text-gold-deep'

  return (
    <a
      href={ENQUIRY_PHONE_TEL}
      className={cn(
        'inline-flex items-center gap-2 font-body text-sm transition',
        toneClass,
        className,
      )}
      aria-label={`Call Omaru Farm enquiries on ${ENQUIRY_PHONE_DISPLAY}`}
    >
      {showIcon ? (
        <Phone
          className={cn('h-4 w-4 shrink-0', tone === 'light' ? 'text-gold' : 'text-gold')}
          aria-hidden
        />
      ) : null}
      {label ? (
        <span className={tone === 'light' ? 'text-white/70' : 'text-stone/80'}>{label}:</span>
      ) : null}
      <span className="font-semibold tracking-wide text-inherit">{ENQUIRY_PHONE_DISPLAY}</span>
    </a>
  )
}
