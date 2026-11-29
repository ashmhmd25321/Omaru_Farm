import { useEffect, useState } from 'react'
import { apiUrl } from '@/utils/api'

export type PageHeroContent = {
  heroKicker: string
  heroTitle: string
  heroLead: string
  heroImage: string
}

type Pages = {
  home: PageHeroContent
  cafe: PageHeroContent
  store: PageHeroContent
}

const EMPTY: PageHeroContent = {
  heroKicker: '',
  heroTitle: '',
  heroLead: '',
  heroImage: '',
}

export function usePageContent(page: keyof Pages) {
  const [content, setContent] = useState<PageHeroContent>(EMPTY)

  useEffect(() => {
    const controller = new AbortController()
    fetch(apiUrl('/api/content/pages'), { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || typeof data !== 'object') return
        const block = (data as Pages)[page]
        if (block && typeof block === 'object') {
          setContent({
            heroKicker: String(block.heroKicker ?? ''),
            heroTitle: String(block.heroTitle ?? ''),
            heroLead: String(block.heroLead ?? ''),
            heroImage: String(block.heroImage ?? ''),
          })
        }
      })
      .catch(() => {})
    return () => controller.abort()
  }, [page])

  return content
}
