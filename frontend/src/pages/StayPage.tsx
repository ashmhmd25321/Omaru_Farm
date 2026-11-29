import { Seo } from '@/components/site/Seo'
import { ResponsivePicture } from '@/components/site/ResponsivePicture'
import { StayBookingPanel } from '@/components/stay/StayBookingPanel'
import { bestImageSrc, OG_SHARE_IMAGE } from '@/utils/optimizedImage'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  BedDouble,
  Bird,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Leaf,
  MapPin,
  PawPrint,
  Sunrise,
  UtensilsCrossed,
  Users,
  Waves,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { staticUrl } from '@/utils/staticUrl'
import { apiUrl } from '@/utils/api'
import {
  DEFAULT_WHATSAPP_NUMBER,
  DEFAULT_WHATSAPP_SECONDARY_NUMBER,
  parseWhatsAppNumber,
} from '@/utils/whatsapp'

type GalleryPhoto = { src: string; label: string }

const roseSrc = (n: number) =>
  staticUrl(`/images/holiday-homes/rose/rose-${String(n).padStart(2, '0')}.jpg`)

// Ordered to match Airbnb's gallery categories: Living room → Kitchen → Dining →
// Bedrooms → Bathrooms → Laundry → Exterior → More
const ROSE_GALLERY: GalleryPhoto[] = [
  { src: roseSrc(1),  label: 'Living room' },
  { src: roseSrc(2),  label: 'Living room' },
  { src: roseSrc(12), label: 'Living room' },
  { src: roseSrc(17), label: 'Living room' },
  { src: roseSrc(4),  label: 'Kitchen' },
  { src: roseSrc(8),  label: 'Kitchen' },
  { src: roseSrc(3),  label: 'Dining area' },
  { src: roseSrc(5),  label: 'Dining area' },
  { src: roseSrc(10), label: 'Bedroom 1' },
  { src: roseSrc(13), label: 'Bedroom 1' },
  { src: roseSrc(16), label: 'Bedroom 1' },
  { src: roseSrc(14), label: 'Bedroom 2' },
  { src: roseSrc(15), label: 'Bedroom 3' },
  { src: roseSrc(6),  label: 'Bedroom 4' },
  { src: roseSrc(9),  label: 'Bathroom 1' },
  { src: roseSrc(11), label: 'Bathroom 1' },
  { src: roseSrc(7),  label: 'Bathroom 2' },
  { src: roseSrc(19), label: 'Laundry' },
  { src: roseSrc(20), label: 'Exterior' },
  { src: roseSrc(21), label: 'Exterior' },
  { src: roseSrc(22), label: 'Exterior' },
  { src: roseSrc(18), label: 'More of the home' },
  { src: roseSrc(23), label: 'More of the home' },
]

const jasmineSrc = (n: number) =>
  staticUrl(`/images/holiday-homes/jasmine/jasmine-${String(n).padStart(2, '0')}.jpg`)

// Files were downloaded in Airbnb's gallery section order, so jasmine-NN.jpg
// already maps 1-to-1 with the labels below.
const JASMINE_GALLERY: GalleryPhoto[] = [
  { src: jasmineSrc(1),  label: 'Living room' },
  { src: jasmineSrc(2),  label: 'Living room' },
  { src: jasmineSrc(3),  label: 'Living room' },
  { src: jasmineSrc(4),  label: 'Kitchen' },
  { src: jasmineSrc(5),  label: 'Kitchen' },
  { src: jasmineSrc(6),  label: 'Kitchen' },
  { src: jasmineSrc(7),  label: 'Dining area' },
  { src: jasmineSrc(8),  label: 'Bedroom 1' },
  { src: jasmineSrc(9),  label: 'Bedroom 1' },
  { src: jasmineSrc(10), label: 'Bedroom 2' },
  { src: jasmineSrc(11), label: 'Bedroom 2' },
  { src: jasmineSrc(12), label: 'Bedroom 3' },
  { src: jasmineSrc(13), label: 'Bedroom 3' },
  { src: jasmineSrc(14), label: 'Bedroom 4' },
  { src: jasmineSrc(15), label: 'Bedroom 4' },
  { src: jasmineSrc(16), label: 'Bedroom 5' },
  { src: jasmineSrc(17), label: 'Bedroom 5' },
  { src: jasmineSrc(18), label: 'Bathroom 1' },
  { src: jasmineSrc(19), label: 'Bathroom 2' },
  { src: jasmineSrc(20), label: 'Bathroom 2' },
  { src: jasmineSrc(21), label: 'Half bathroom' },
  { src: jasmineSrc(22), label: 'Backyard' },
  { src: jasmineSrc(23), label: 'Patio' },
  { src: jasmineSrc(24), label: 'Front yard' },
  { src: jasmineSrc(25), label: 'Laundry' },
  { src: jasmineSrc(26), label: 'Exterior' },
  { src: jasmineSrc(27), label: 'Game room' },
  { src: jasmineSrc(28), label: 'Game room' },
  { src: jasmineSrc(29), label: 'More of the home' },
]

const GOLD_GRADIENT = 'linear-gradient(135deg, #775a19 0%, #c5a059 100%)'

const AMENITY_ICONS = {
  BedDouble,
  Waves,
  UtensilsCrossed,
  Leaf,
  PawPrint,
  Users,
  MapPin,
  Sunrise,
  Bird,
  CalendarDays,
} as const

type AmenityIconName = keyof typeof AMENITY_ICONS

function amenityIcon(name: string) {
  return AMENITY_ICONS[name as AmenityIconName] ?? Leaf
}

function stayImageUrl(src: string) {
  const raw = String(src ?? '').trim()
  if (!raw) return ''
  if (/^https?:\/\//i.test(raw)) return raw
  const s = raw.replace(/^\/+/, '')
  if (s.startsWith('images/')) return staticUrl(`/${s}`)
  if (s.startsWith('uploads/')) return staticUrl(`/images/${s}`)
  return staticUrl(`/${s}`)
}

type StayAmenity = { icon: string; label: string }

type StayListingCard = {
  id: string | number
  slug?: string
  name: string
  type: string
  badge: string | null
  tagline: string
  description: string
  amenities: StayAmenity[]
  guests: string
  bookingUrl: string | null
  bookingCta?: string
  image: string
  gallery?: GalleryPhoto[]
  imagePosition: 'left' | 'right'
}

type StayGroupCard = {
  id: string | number
  title: string
  lead: string
  stays: StayListingCard[]
}

type StayPageCopy = {
  heroKicker: string
  heroTitleLine: string
  heroTitleItalic: string
  heroLead: string
  heroImage: string
  sectionTitle: string
  sectionLead: string
}

function resolveStayCard(stay: StayListingCard): StayListingCard {
  const gallery = (stay.gallery ?? [])
    .map((photo) => ({ src: stayImageUrl(photo.src), label: photo.label }))
    .filter((photo) => photo.src)
  return {
    ...stay,
    image: stayImageUrl(stay.image) || gallery[0]?.src || '',
    gallery: gallery.length ? gallery : undefined,
    badge: stay.badge || null,
    bookingUrl: stay.bookingUrl || null,
  }
}

const fadeUp = {
  hidden: { opacity: 0, y: 26 },
  show: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] as const },
  }),
}

type StayGroup = 'on-farm' | 'holiday-home'

const ON_FARM_STAYS = [
  {
    id: 'daisy',
    slug: 'daisy',
    group: 'on-farm' as StayGroup,
    name: 'Daisy',
    type: 'On-Farm · Self-Contained Cabin',
    badge: 'Most Popular',
    tagline: 'Wake to the sound of the farm.',
    description:
      'A self-contained cabin on Omaru Farm — part of a working farm established in 1970. Enjoy life in the open paddock without compromising on comfort, with the finest farm produce on your doorstep.',
    amenities: [
      { icon: 'BedDouble', label: 'King bed + sofa bed' },
      { icon: 'Waves', label: 'Private deck, ocean views' },
      { icon: 'UtensilsCrossed', label: 'Self-contained kitchen' },
    ],
    guests: '2–4',
    bookingUrl: null,
    image: bestImageSrc('/images/farm/IMG_9130.jpg'),
    gallery: undefined as GalleryPhoto[] | undefined,
    imagePosition: 'left' as const,
  },
  {
    id: 'daphne',
    slug: 'daphne',
    group: 'on-farm' as StayGroup,
    name: 'Daphne',
    type: 'On-Farm · Self-Contained Cabin',
    badge: null,
    tagline: 'Surrounded by olive trees and open skies.',
    description:
      'A self-contained cabin on Omaru Farm, nestled among ancient olive groves. Warm interiors and veranda views stretch across the Phillip Island farmscape.',
    amenities: [
      { icon: 'BedDouble', label: 'Queen & twin rooms' },
      { icon: 'Leaf', label: 'Olive grove outlook' },
      { icon: 'PawPrint', label: 'Dog-friendly outdoors' },
    ],
    guests: '2–4',
    bookingUrl: null,
    image: staticUrl('/images/farm/2025-01-12-8.jpg'),
    gallery: undefined as GalleryPhoto[] | undefined,
    imagePosition: 'right' as const,
  },
]

const HOLIDAY_HOME_STAYS = [
  {
    id: 'rose-by-omaru-farm',
    slug: 'rose-by-omaru-farm',
    group: 'holiday-home' as StayGroup,
    name: 'Rose by Omaru Farm',
    type: 'Holiday Home · Phillip Island',
    badge: null,
    tagline: 'The perfect island getaway in Cowes.',
    description:
      'A spacious four-bedroom holiday home in the heart of Cowes, Phillip Island. Relax in the outdoor hot tub after exploring the island, unwind in cosy living spaces, and enjoy a fully equipped kitchen close to local beaches, cafes, shops, and the Penguin Parade.',
    amenities: [
      { icon: 'Users', label: '10 guests' },
      { icon: 'BedDouble', label: '4 bedrooms, 5 beds, 2 baths' },
      { icon: 'Waves', label: 'Outdoor hot tub' },
      { icon: 'UtensilsCrossed', label: 'Kitchen, wifi, parking' },
    ],
    guests: '10',
    bookingUrl: 'https://www.airbnb.com.au/rooms/1377277021524589149?guests=1&adults=1&s=67&unique_share_id=9414357d-89c2-4786-b862-7b94c999640f&source_impression_id=p3_1779517969_P3IRQGtTZUwYTH6T',
    image: ROSE_GALLERY[0]!.src,
    gallery: ROSE_GALLERY,
    imagePosition: 'left' as const,
  },
  {
    id: 'jasmine-by-omaru-farm',
    slug: 'jasmine-by-omaru-farm',
    group: 'holiday-home' as StayGroup,
    name: 'Jasmine by Omaru Farm',
    type: 'Holiday Home · Phillip Island',
    badge: null,
    tagline: 'A peaceful five-bedroom retreat near Cowes.',
    description:
      'A warm and welcoming five-bedroom holiday home for families or friends seeking a peaceful Phillip Island escape. Walk to Cowes town centre, cafes, and the foreshore, enjoy a game on the pool table or relaxed barbeque, and explore Red Rocks Beach, the Grand Prix Circuit, the Penguin Parade, and the Nobbies.',
    amenities: [
      { icon: 'Users', label: '12 guests' },
      { icon: 'BedDouble', label: '5 bedrooms, 6 beds, 2.5 baths' },
      { icon: 'MapPin', label: 'Walk to Cowes and foreshore' },
      { icon: 'UtensilsCrossed', label: 'Kitchen, wifi, workspace, parking' },
    ],
    guests: '12',
    bookingUrl: 'https://www.airbnb.com.au/rooms/1387952701303020884?guests=1&adults=1&s=67&unique_share_id=19c46540-f704-42d5-9848-e975de620952&source_impression_id=p3_1779517989_P34-Oun_Clb_uWZm',
    image: JASMINE_GALLERY[0]!.src,
    gallery: JASMINE_GALLERY,
    imagePosition: 'right' as const,
  },
]

const FALLBACK_STAY_PAGE: StayPageCopy = {
  heroKicker: 'Welcome to Omaru',
  heroTitleLine: 'A Sanctuary',
  heroTitleItalic: 'Silence',
  heroLead:
    'Only our self-contained cabins are on Omaru Farm. Holiday homes are separate properties on Phillip Island — each a comfortable base minutes from the farm and the Penguin Parade.',
  heroImage: '/images/farm/image-farm/Gemini_Generated_Image_f9njj4f9njj4f9nj.jpg',
  sectionTitle: 'The Stays',
  sectionLead:
    'Stay in a self-contained cabin on the farm, or choose a holiday home elsewhere on Phillip Island — both keep you close to Omaru, the café, and island adventures.',
}

const FALLBACK_STAY_GROUPS: StayGroupCard[] = [
  {
    id: 'on-farm',
    title: 'On the Farm',
    lead: 'Daisy and Daphne — our self-contained cabins on Omaru Farm. Wake to paddocks, farm sounds, and views across the land.',
    stays: ON_FARM_STAYS,
  },
  {
    id: 'holiday-homes',
    title: 'Holiday Homes on Phillip Island',
    lead: 'Rose and Jasmine by Omaru Farm are separate holiday homes in Cowes, available for accommodation with easy access to Omaru Farm, beaches, cafes, and island attractions.',
    stays: HOLIDAY_HOME_STAYS,
  },
]

const EXPERIENCES = [
  { Icon: Sunrise,         label: 'Taste the Life',      desc: 'Savour breakfast on your private deck as mist lifts from the paddocks at dawn.' },
  { Icon: UtensilsCrossed, label: 'Wildlife Chef',        desc: 'Dine on produce grown steps from your door — picked fresh, served with care.' },
]

export function StayPage() {
  const [cabin, setCabin] = useState('')
  const [cabinSlug, setCabinSlug] = useState('')
  const [businessNumber, setBusinessNumber] = useState(DEFAULT_WHATSAPP_NUMBER)
  const [secondaryNumber, setSecondaryNumber] = useState(DEFAULT_WHATSAPP_SECONDARY_NUMBER)
  const [stayPage, setStayPage] = useState<StayPageCopy>(FALLBACK_STAY_PAGE)
  const [stayGroups, setStayGroups] = useState<StayGroupCard[]>(FALLBACK_STAY_GROUPS)
  const [lightbox, setLightbox] = useState<{ images: GalleryPhoto[]; index: number; name: string } | null>(null)

  const allBookableStays = useMemo(
    () => stayGroups.flatMap((group) => group.stays),
    [stayGroups],
  )

  useEffect(() => {
    if (allBookableStays.length === 0 || cabin) return
    // Default once only — do not reset when the booking dropdown picks an API property
    // that is not listed in the CMS cards (e.g. Daisy / Daphne).
    setCabin(allBookableStays[0].name)
    setCabinSlug(String(allBookableStays[0].slug ?? allBookableStays[0].id ?? ''))
  }, [allBookableStays, cabin])

  const openBookingForStay = (stay: StayListingCard) => {
    setCabin(stay.name)
    setCabinSlug(String(stay.slug ?? stay.id ?? ''))
    window.requestAnimationFrame(() => {
      document.getElementById('book')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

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

  useEffect(() => {
    const controller = new AbortController()
    fetch(apiUrl('/api/content/stay'), { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('stay content unavailable'))))
      .then((data: unknown) => {
        if (!data || typeof data !== 'object') return
        const value = data as {
          page?: Partial<StayPageCopy>
          groups?: Array<{
            id?: number
            slug?: string
            title?: string
            lead?: string
            listings?: Array<Partial<StayListingCard> & { type?: string; slug?: string }>
          }>
        }
        if (value.page) {
          setStayPage({ ...FALLBACK_STAY_PAGE, ...value.page })
        }
        if (!Array.isArray(value.groups) || value.groups.length === 0) return
        const nextGroups = value.groups
          .map((group, groupIdx) => ({
            id: group.slug ?? group.id ?? groupIdx,
            title: String(group.title ?? ''),
            lead: String(group.lead ?? ''),
            stays: (group.listings ?? []).map((listing, idx) =>
              resolveStayCard({
                id: listing.slug ?? listing.id ?? listing.name ?? `${groupIdx}-${idx}`,
                slug: listing.slug ? String(listing.slug) : undefined,
                name: String(listing.name ?? ''),
                type: String(listing.type ?? ''),
                badge: listing.badge ?? null,
                tagline: String(listing.tagline ?? ''),
                description: String(listing.description ?? ''),
                amenities: Array.isArray(listing.amenities) ? listing.amenities : [],
                guests: String(listing.guests ?? ''),
                bookingUrl: listing.bookingUrl ?? null,
                bookingCta: listing.bookingCta,
                image: String(listing.image ?? ''),
                gallery: listing.gallery,
                imagePosition: listing.imagePosition === 'right' ? 'right' : 'left',
              }),
            ),
          }))
          .filter((group) => group.title)
        if (nextGroups.length) setStayGroups(nextGroups)
      })
      .catch(() => {})
    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (!lightbox) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null)
      if (e.key === 'ArrowRight') setLightbox((l) => (l ? { ...l, index: (l.index + 1) % l.images.length } : l))
      if (e.key === 'ArrowLeft') setLightbox((l) => (l ? { ...l, index: (l.index - 1 + l.images.length) % l.images.length } : l))
    }
    window.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [lightbox])

  return (
    <>
      <Seo
        title="Stay at Omaru Farm | On-Farm Cabins & Phillip Island Holiday Homes"
        description="Self-contained cabins on Omaru Farm, plus separate holiday homes on Phillip Island. Farm stays, dark skies, and easy access to the Penguin Parade."
        path="/stay"
        image={OG_SHARE_IMAGE}
      />

      <main>

        {/* ══════════════════════════════════════════
            HERO — sunset patio retreat, bottom-left text
        ══════════════════════════════════════════ */}
        <section className="relative flex min-h-[80vh] items-end overflow-hidden bg-surface">
          <img
            src={stayImageUrl(stayPage.heroImage) || staticUrl('/images/farm/image-farm/Gemini_Generated_Image_f9njj4f9njj4f9nj.jpg')}
            alt="Terrace dining at Omaru Farm overlooking Phillip Island coastline at sunset"
            className="absolute inset-0 h-full w-full object-cover object-[center_45%]"
            loading="eager"
            fetchPriority="high"
            decoding="sync"
          />
          {/* Light scrim — readable text without heavy darkening */}
          <div className="absolute inset-0 bg-gradient-to-r from-charcoal/48 via-charcoal/18 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/52 via-charcoal/12 to-white/8" />

          <div className="relative z-10 mx-auto w-full max-w-[92vw] px-5 pb-20 md:pb-28">
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-xl"
            >
              <p className="mb-4 font-body text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-gold drop-shadow-[0_1px_10px_rgba(255,255,255,0.75)]">
                {stayPage.heroKicker}
              </p>
              <h1 className="hero-headline font-heading text-[2.6rem] font-semibold leading-[1.04] tracking-[-0.03em] text-white drop-shadow-[0_2px_24px_rgba(22,14,4,0.48)] sm:text-5xl md:text-[3.5rem] lg:text-[4rem]">
                {stayPage.heroTitleLine}<br />
                of <span className="italic text-gold">{stayPage.heroTitleItalic}</span>
              </h1>
              <p className="mt-5 font-body text-base leading-[1.78] text-white/92 drop-shadow-[0_2px_16px_rgba(22,14,4,0.42)] md:text-lg">
                {stayPage.heroLead}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#stays"
                  className="inline-flex h-11 items-center rounded-sm px-8 font-body text-sm font-semibold uppercase tracking-[0.12em] text-white transition hover:brightness-105"
                  style={{ background: GOLD_GRADIENT }}
                >
                  Explore Retreats
                </a>
                <a
                  href="#book"
                  className="inline-flex h-11 items-center rounded-sm border border-white/25 bg-transparent px-8 font-body text-sm font-semibold uppercase tracking-[0.12em] text-white/85 transition hover:border-white/45 hover:bg-white/8"
                >
                  Check Availability
                </a>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ══════════════════════════════════════════
            THE STAYS — white, alternating editorial rows
        ══════════════════════════════════════════ */}
        <section id="stays" className="bg-white py-24 md:py-32">
          <div className="mx-auto max-w-[92vw] px-5">

            {/* Section heading */}
            <motion.div
              className="mb-14"
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.3 }}
              custom={0}
              variants={fadeUp}
            >
              <h2 className="font-heading text-4xl font-semibold leading-[1.07] tracking-[-0.025em] text-charcoal md:text-5xl">
                {stayPage.sectionTitle}
              </h2>
              <p className="mt-4 max-w-xl font-body text-base leading-[1.75] text-stone">
                {stayPage.sectionLead}
              </p>
            </motion.div>

            <motion.div className="space-y-24 md:space-y-32">
              {stayGroups.map((group, groupIdx) => (
                <motion.div key={group.id}>
                  <div className={`mb-12 ${groupIdx > 0 ? 'border-t border-charcoal/8 pt-12' : ''}`}>
                    <h3 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-charcoal md:text-3xl">
                      {group.title}
                    </h3>
                    <p className="mt-3 max-w-2xl font-body text-sm leading-[1.75] text-stone">
                      {group.lead}
                    </p>
                  </div>

                  <div className="space-y-20 md:space-y-28">
              {group.stays.map((stay, idx) => {
                const isLeft = stay.imagePosition === 'left'
                return (
                  <motion.div
                    key={String(stay.id)}
                    id={String(stay.id)}
                    className={`scroll-mt-28 grid items-center gap-10 md:grid-cols-[5fr_6fr] md:gap-14 lg:gap-20 ${isLeft ? '' : 'md:[&>*:first-child]:order-2 md:[&>*:last-child]:order-1'}`}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true, amount: 0.15 }}
                    custom={idx * 0.05}
                    variants={fadeUp}
                  >
                    {/* Image + optional gallery */}
                    <div>
                      <div className="group relative overflow-hidden rounded-sm">
                        {stay.badge && (
                          <span
                            className="absolute left-4 top-4 z-10 rounded-sm px-3 py-1 font-body text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-white"
                            style={{ background: GOLD_GRADIENT }}
                          >
                            {stay.badge}
                          </span>
                        )}
                        {stay.gallery && stay.gallery.length > 1 ? (
                          <button
                            type="button"
                            onClick={() => setLightbox({ images: stay.gallery!, index: 0, name: stay.name })}
                            className="block h-72 w-full overflow-hidden md:h-[380px]"
                            aria-label={`Open ${stay.name} photo gallery`}
                          >
                            <img
                              src={stay.image}
                              alt={`${stay.name} — ${stay.gallery[0]!.label}`}
                              className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                              loading="lazy"
                            />
                            <span className="pointer-events-none absolute bottom-3 left-3 rounded-sm bg-black/55 px-2.5 py-1 font-body text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-sm">
                              {stay.gallery[0]!.label}
                            </span>
                            <span className="pointer-events-none absolute bottom-3 right-3 rounded-sm bg-black/55 px-2.5 py-1 font-body text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-sm">
                              {stay.gallery.length} photos
                            </span>
                          </button>
                        ) : (
                          <img
                            src={stay.image}
                            alt={stay.name}
                            className="h-72 w-full object-cover transition duration-700 group-hover:scale-[1.03] md:h-[380px]"
                            loading="lazy"
                          />
                        )}
                      </div>
                      {stay.gallery && stay.gallery.length > 1 && (
                        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
                          {stay.gallery.slice(1, 6).map((photo, gIdx) => (
                            <button
                              type="button"
                              key={photo.src}
                              onClick={() => setLightbox({ images: stay.gallery!, index: gIdx + 1, name: stay.name })}
                              className="group relative overflow-hidden rounded-sm"
                              aria-label={`Open ${photo.label} photo of ${stay.name}`}
                            >
                              <img
                                src={photo.src}
                                alt={`${stay.name} — ${photo.label}`}
                                className="h-20 w-full object-cover transition duration-500 group-hover:scale-[1.05] md:h-20"
                                loading="lazy"
                              />
                              <span className="pointer-events-none absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/75 to-transparent px-1.5 pb-1 pt-3 text-center font-body text-[0.55rem] font-semibold uppercase tracking-[0.12em] text-white">
                                {photo.label}
                              </span>
                              {gIdx === 4 && stay.gallery!.length > 6 && (
                                <span className="absolute inset-0 flex items-center justify-center bg-black/55 font-body text-xs font-semibold text-white">
                                  +{stay.gallery!.length - 6}
                                </span>
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div>
                      <p className="font-body text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-gold">
                        {stay.type}
                      </p>
                      <h3 className="mt-3 font-heading text-3xl font-semibold leading-tight tracking-[-0.02em] text-charcoal md:text-4xl">
                        {stay.name}
                      </h3>
                      <p className="mt-1.5 font-body text-sm italic text-stone">{stay.tagline}</p>
                      <p className="mt-5 font-body text-base leading-[1.78] text-stone">{stay.description}</p>

                      {/* Amenity icons */}
                      <div className="mt-6 flex flex-wrap gap-5">
                        {stay.amenities.map(({ icon, label }) => {
                          const Icon = amenityIcon(icon)
                          return (
                          <span key={label} className="inline-flex items-center gap-2 font-body text-sm text-bark">
                            <Icon className="h-4 w-4 shrink-0 text-gold" strokeWidth={1.75} aria-hidden />
                            {label}
                          </span>
                          )
                        })}
                      </div>

                      {/* Booking links */}
                      <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                        {stay.bookingUrl ? (
                          <a
                            href={stay.bookingUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 font-body text-xs font-semibold uppercase tracking-[0.16em] text-gold-deep transition hover:text-gold"
                          >
                            {stay.bookingCta || 'View on Airbnb'} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                          </a>
                        ) : null}
                        <a
                          href="#book"
                          onClick={(e) => {
                            e.preventDefault()
                            openBookingForStay(stay)
                          }}
                          className="inline-flex items-center gap-2 font-body text-xs font-semibold uppercase tracking-[0.16em] text-gold-deep transition hover:text-gold"
                        >
                          Book direct <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                        </a>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ══════════════════════════════════════════
            THE EXPERIENCE — light editorial grid
        ══════════════════════════════════════════ */}
        <section className="bg-surface py-24 md:py-32">
          <div className="mx-auto max-w-[92vw] px-5">

            {/* Heading */}
            <motion.div
              className="mb-14 text-center"
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.4 }}
              custom={0}
              variants={fadeUp}
            >
              <p className="font-body text-[0.68rem] font-semibold uppercase tracking-[0.3em] text-gold/70">
                More Than a Place to Sleep
              </p>
              <h2 className="mt-4 font-heading text-4xl font-semibold leading-[1.07] tracking-[-0.025em] text-charcoal md:text-5xl">
                The Experience
              </h2>
              <p className="mx-auto mt-4 max-w-lg font-body text-base leading-[1.75] text-stone">
                Slow mornings, farm encounters, and paddock views that reset the soul.
              </p>
            </motion.div>

            {/* Asymmetric experience grid */}
            <div className="grid gap-4 md:grid-cols-[3fr_2fr]">

              {/* Left: large dark image card — Cosmic Silence */}
              <motion.div
                className="group relative min-h-[440px] overflow-hidden rounded-sm"
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.15 }}
                custom={0.06}
                variants={fadeUp}
              >
                <ResponsivePicture
                  src="/images/farm/AEA8C771269A966E816D1F714AD4BE2D.JPG"
                  alt="Night sky at Omaru Farm — stargazing and Aurora Australis, Phillip Island"
                  className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-estate/90 via-estate/50 to-estate/20" />
                <div className="absolute inset-x-0 bottom-0 p-8 md:p-10">
                  <span className="inline-flex items-center gap-2 font-body text-[0.65rem] font-semibold uppercase tracking-[0.26em] text-gold">
                    <Sunrise className="h-3.5 w-3.5" aria-hidden />
                    Far from the City
                  </span>
                  <h3 className="mt-2 font-heading text-3xl font-semibold text-white">
                    Cosmic Silence
                  </h3>
                  <p className="mt-3 max-w-sm font-body text-sm leading-relaxed text-white/65">
                    Experience absolute darkness and absolute quiet. Away from city light pollution, the night sky at Omaru is extraordinary — and on clear southern nights, guests may be fortunate enough to witness the Aurora Australis from the farm.
                  </p>
                </div>
              </motion.div>

              {/* Right column */}
              <motion.div
                className="flex flex-col gap-4"
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.15 }}
                custom={0.16}
                variants={fadeUp}
              >
                {/* Heritage estate card */}
                <div
                  className="relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-sm border border-parchment/70 bg-white p-7 shadow-[0_8px_30px_rgba(26,18,8,0.04)]"
                >
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{ backgroundImage: 'radial-gradient(circle at 70% 30%, rgba(197,160,89,0.12) 0%, transparent 55%)' }}
                  />
                  <div className="relative">
                    <p className="font-body text-[0.6rem] font-semibold uppercase tracking-[0.36em] text-gold-deep">
                      Farm Heritage
                    </p>
                    <h3 className="mt-2 font-heading text-2xl font-semibold tracking-[0.06em] text-charcoal">
                      Omaru Farm
                    </h3>
                    <p className="mt-0.5 font-body text-[0.6rem] uppercase tracking-[0.24em] text-stone">Est. 1970 · Phillip Island</p>
                  </div>
                  <div className="relative mt-4">
                    <div className="h-px w-full" style={{ background: 'linear-gradient(to right, transparent, rgba(197,160,89,0.25), transparent)' }} />
                    <p className="mt-4 font-heading text-lg italic font-normal text-bark">
                      "Where the land speaks and silence is the luxury."
                    </p>
                  </div>
                </div>

                {/* Two small experience icon cards */}
                <div className="grid grid-cols-2 gap-4">
                  {EXPERIENCES.map(({ Icon, label, desc }) => (
                    <div key={label} className="rounded-sm border border-parchment/70 bg-white p-6 shadow-[0_8px_30px_rgba(26,18,8,0.04)]">
                      <div
                        className="mb-4 flex h-9 w-9 items-center justify-center rounded-sm"
                        style={{ background: GOLD_GRADIENT }}
                      >
                        <Icon className="h-4 w-4 text-white" strokeWidth={2} aria-hidden />
                      </div>
                      <p className="font-heading text-base font-semibold text-charcoal">{label}</p>
                      <p className="mt-1.5 font-body text-xs leading-relaxed text-stone">{desc}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Feature strip */}
            <motion.div
              className="mt-14 flex flex-wrap items-center justify-center gap-8"
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              custom={0.3}
              variants={fadeUp}
            >
              {[
                { Icon: Bird,   text: '5 min to Penguin Parade' },
                { Icon: Waves,  text: 'Ocean views from the paddock' },
                { Icon: PawPrint, text: 'Farm animals on-site' },
                { Icon: MapPin,  text: '776 Ventnor Road, Ventnor, Phillip Island VIC 3922' },
              ].map(({ Icon, text }) => (
                <span key={text} className="inline-flex items-center gap-2 font-body text-xs text-stone">
                  <Icon className="h-3.5 w-3.5 text-gold/55" aria-hidden />
                  {text}
                </span>
              ))}
            </motion.div>

          </div>
        </section>

        {/* ══════════════════════════════════════════
            BOOK YOUR RETREAT — direct online booking
        ══════════════════════════════════════════ */}
        <section id="book" className="bg-surface-low py-24 md:py-32">
          <div className="mx-auto max-w-[92vw] px-5">
            <motion.div
              className="mx-auto max-w-2xl"
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.2 }}
              custom={0}
              variants={fadeUp}
            >
              <div className="mb-10 text-center">
                <h2 className="font-heading text-4xl font-semibold leading-[1.07] tracking-[-0.025em] text-charcoal md:text-5xl">
                  Book Your Retreat
                </h2>
                <p className="mx-auto mt-4 max-w-md font-body text-base leading-[1.75] text-stone">
                  Check live availability and complete your booking with secure payment on this website — no WhatsApp required.
                </p>
              </div>

              <StayBookingPanel
                embedded
                initialPropertyName={cabin}
                initialPropertySlug={cabinSlug}
                onPropertyChange={(name, id) => {
                  setCabin(name)
                  // Keep slug in sync when guest changes the dropdown
                  const match = allBookableStays.find((s) => s.name === name)
                  setCabinSlug(String(match?.slug ?? match?.id ?? name.toLowerCase().split(/\s+/)[0] ?? ''))
                  void id
                }}
                whatsappNumber={businessNumber}
                whatsappSecondary={secondaryNumber}
              />
            </motion.div>
          </div>
        </section>

      </main>

      <AnimatePresence>
        {lightbox && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
          >
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setLightbox(null) }}
              className="absolute right-5 top-5 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
              aria-label="Close gallery"
            >
              <X className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setLightbox((l) => (l ? { ...l, index: (l.index - 1 + l.images.length) % l.images.length } : l))
              }}
              className="absolute left-3 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 md:left-6"
              aria-label="Previous photo"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setLightbox((l) => (l ? { ...l, index: (l.index + 1) % l.images.length } : l))
              }}
              className="absolute right-3 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 md:right-6"
              aria-label="Next photo"
            >
              <ChevronRight className="h-6 w-6" />
            </button>

            <motion.div
              key={lightbox.index}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="relative mx-auto flex max-h-[90vh] max-w-[92vw] flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={lightbox.images[lightbox.index]!.src}
                alt={`${lightbox.name} — ${lightbox.images[lightbox.index]!.label}`}
                className="max-h-[80vh] w-auto rounded-sm object-contain shadow-[0_30px_120px_rgba(0,0,0,0.5)]"
              />
              <p className="mt-4 font-heading text-base font-semibold text-white">
                {lightbox.images[lightbox.index]!.label}
              </p>
              <p className="mt-1 font-body text-[0.65rem] uppercase tracking-[0.22em] text-white/55">
                {lightbox.name} · {lightbox.index + 1} / {lightbox.images.length}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
