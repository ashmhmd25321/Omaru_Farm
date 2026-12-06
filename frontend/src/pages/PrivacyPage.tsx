import { Seo } from '@/components/site/Seo'
import { LegalDocument } from '@/components/site/LegalDocument'
import { LEGAL_LAST_UPDATED, PRIVACY_SECTIONS } from '@/data/legalContent'

export function PrivacyPage() {
  return (
    <>
      <Seo
        title="Privacy Policy | Omaru Farm"
        description="How Omaru Farm collects, uses, discloses and protects personal information across our website, store, café and holiday accommodation."
        path="/privacy"
      />
      <LegalDocument
        title="Privacy Policy"
        lastUpdated={LEGAL_LAST_UPDATED}
        sections={PRIVACY_SECTIONS}
        crossLink={{ label: 'Terms of Use & Conditions', to: '/terms' }}
      />
    </>
  )
}
