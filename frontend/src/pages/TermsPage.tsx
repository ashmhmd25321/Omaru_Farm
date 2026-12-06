import { Seo } from '@/components/site/Seo'
import { LegalDocument } from '@/components/site/LegalDocument'
import { LEGAL_LAST_UPDATED, TERMS_SECTIONS } from '@/data/legalContent'

export function TermsPage() {
  return (
    <>
      <Seo
        title="Terms of Use & Conditions | Omaru Farm"
        description="Terms of use and conditions for Omaru Farm online orders, farm stay and holiday accommodation bookings, café reservations and website use."
        path="/terms"
      />
      <LegalDocument
        title="Terms of Use & Conditions"
        lastUpdated={LEGAL_LAST_UPDATED}
        sections={TERMS_SECTIONS}
        crossLink={{ label: 'Privacy Policy', to: '/privacy' }}
      />
    </>
  )
}
