import { useEffect, useMemo, useState } from 'react'
import { Seo } from '@/components/site/Seo'
import { ResponsivePicture } from '@/components/site/ResponsivePicture'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Clock3, Leaf, MapPin, PackageSearch, Search, Wheat, X } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { productCatalog } from '@/data/productCatalog'
import { EnquiryPhoneLink } from '@/components/site/EnquiryPhone'
import { PromotionsStrip } from '@/components/site/PromotionsStrip'
import { useCart } from '@/context/CartContext'
import { useContactHours } from '@/hooks/useContactHours'
import { usePageContent } from '@/hooks/usePageContent'
import { productImageUrl } from '@/utils/productImage'
import { staticUrl } from '@/utils/staticUrl'
import { apiUrl } from '@/utils/api'

const GOLD_GRADIENT = 'linear-gradient(135deg, #775a19 0%, #c5a059 100%)'
/** Cart CTAs — black mixed with gold */
const CART_BTN_BG = 'linear-gradient(135deg, #775a19 0%, #c5a059 100%)'
const CART_BTN_CLASS =
  'rounded-sm px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white shadow-[0_2px_10px_rgba(26,21,16,0.18)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40'
const CART_BTN_CLASS_LG =
  'w-full rounded-sm px-4 py-3 text-sm font-semibold text-white shadow-[0_2px_12px_rgba(26,21,16,0.2)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40'
// Show exact remaining quantity when low (customer-facing).
const LOW_STOCK_THRESHOLD = 9

const fadeUp = {
  hidden: { opacity: 0, y: 26 },
  show: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] as const },
  }),
}

/** Customer-facing stock hint — never shows exact qty when stock is healthy. */
function stockStatusText(stockQty?: number): string | null {
  if (stockQty === undefined || !Number.isFinite(stockQty)) return null
  if (stockQty <= 0) return 'Out of stock'
  if (stockQty <= LOW_STOCK_THRESHOLD) {
    return stockQty === 1 ? 'Only 1 left' : `Only ${stockQty} left`
  }
  return null
}

function StockHint({ stockQty, className = '' }: { stockQty?: number; className?: string }) {
  const text = stockStatusText(stockQty)
  if (!text) return null
  const out = stockQty !== undefined && stockQty <= 0
  return (
    <p
      className={`${className} font-body text-xs font-semibold ${
        out ? 'text-red-700' : 'text-amber-800'
      }`}
    >
      {text}
    </p>
  )
}

/** product images pool for catalog items without an API image */
const FALLBACK_IMGS = [
  '/images/products/20260311_130334.jpg',
  '/images/products/20260311_130456.jpg',
  '/images/products/20260311_130712.jpg',
  '/images/products/20260311_130805.jpg',
  '/images/products/20260311_130831.jpg',
  '/images/products/20260311_130909.jpg',
  '/images/products/20260311_130929.jpg',
  '/images/products/20260311_130944.jpg',
  '/images/products/20260311_130957.jpg',
  '/images/products/20260311_131012.jpg',
  '/images/products/20260311_131023.jpg',
  '/images/products/20260311_131037.jpg',
  '/images/products/20260311_131115.jpg',
  '/images/products/20260311_131121.jpg',
  '/images/products/20260311_131126.jpg',
  '/images/products/20260311_131151.jpg',
  '/images/products/20260311_131257.jpg',
  '/images/products/20260311_131331.jpg',
  '/images/products/20260311_131358.jpg',
  '/images/products/20260311_131523.jpg',
  '/images/products/20260311_131542.jpg',
  '/images/products/20260311_131619.jpg',
  '/images/products/20260311_131655.jpg',
  '/images/products/20260311_131702.jpg',
  '/images/products/20260311_131721.jpg',
  '/images/products/20260311_131758.jpg',
  '/images/products/20260311_131810.jpg',
  '/images/products/20260311_131846.jpg',
  '/images/products/20260311_131852.jpg',
  '/images/products/20260311_131913.jpg',
  '/images/products/20260311_131920.jpg',
  '/images/products/20260311_131930.jpg',
  '/images/products/20260311_131936.jpg',
  '/images/products/20260311_132043.jpg',
  '/images/products/20260311_132107.jpg',
  '/images/products/20260311_132126.jpg',
]

function imgFor(apiImage: string, index: number): string {
  if (apiImage) return productImageUrl(apiImage)
  return staticUrl(FALLBACK_IMGS[index % FALLBACK_IMGS.length]!)
}

type PageToken = number | 'ellipsis'
type Product = {
  id?: number
  name: string
  size: string
  price: number
  image: string
  images?: string[]
  description?: string
  category: string
  stockQty?: number
}

function paginationItems(total: number, current: number, siblingCount: number): PageToken[] {
  if (total <= 0) return []
  if (total === 1) return [1]
  const set = new Set<number>()
  set.add(1); set.add(total)
  for (let i = current - siblingCount; i <= current + siblingCount; i++) {
    if (i >= 1 && i <= total) set.add(i)
  }
  const sorted = [...set].sort((a, b) => a - b)
  const out: PageToken[] = []
  for (let i = 0; i < sorted.length; i++) {
    const p = sorted[i]!
    if (i > 0 && p - sorted[i - 1]! > 1) out.push('ellipsis')
    out.push(p)
  }
  return out
}

export function StorePage() {
  const contactHours = useContactHours()
  const pageContent = usePageContent('store')
  const [searchParams, setSearchParams] = useSearchParams()
  const productPreviewId = searchParams.get('product')
  const { addItem } = useCart()

  const [products, setProducts] = useState<Product[]>(
    productCatalog.map((p) => ({ ...p, image: '' })),
  )
  const [managedCategoryNames, setManagedCategoryNames] = useState<string[]>([])

  const categories = useMemo(() => {
    const fromProducts = Array.from(new Set(products.map((p) => p.category).filter(Boolean)))
    const ordered = managedCategoryNames.filter((c) => fromProducts.includes(c))
    const rest = fromProducts.filter((c) => !managedCategoryNames.includes(c)).sort((a, b) => a.localeCompare(b))
    return ['All', ...ordered, ...rest]
  }, [managedCategoryNames, products])

  const [query,    setQuery]    = useState('')
  const [category, setCategory] = useState('All')
  const [sortBy,   setSortBy]   = useState<'name' | 'price-low' | 'price-high'>('name')
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [modalImageIndex, setModalImageIndex] = useState(0)
  const pageSize = 12

  /* ── API fetch: category order ── */
  useEffect(() => {
    const controller = new AbortController()
    fetch(apiUrl('/api/product-categories'), {
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((rows: unknown) => {
        if (!Array.isArray(rows)) return
        setManagedCategoryNames(
          rows.map((r) => String((r as { name?: string }).name ?? '').trim()).filter(Boolean),
        )
      })
      .catch((error) => { console.warn('Unable to load product categories', error) })
    return () => controller.abort()
  }, [])

  /* ── API fetch: products ── */
  useEffect(() => {
    const controller = new AbortController()
    fetch(apiUrl('/api/products'), {
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((rows: unknown) => {
        if (!Array.isArray(rows) || rows.length === 0) return
        setProducts(
          rows.map((item) => {
            const row = item as Record<string, unknown>
            return {
              id: Number(row.id ?? 0),
              name: String(row.name ?? ''),
              size: String(row.size ?? ''),
              price: Number(row.price ?? 0),
              image: String(row.image ?? ''),
              images: Array.isArray(row.images) ? row.images.map((x) => String(x ?? '')).filter(Boolean) : undefined,
              description: row.description !== undefined ? String(row.description ?? '') : undefined,
              category: String(row.category ?? 'Other'),
              stockQty: row.stockQty !== undefined ? Number(row.stockQty) : undefined,
            }
          }),
        )
      })
      .catch((error) => { console.warn('Unable to load products', error) })
    return () => controller.abort()
  }, [])

  /* ── Open product modal from URL param ── */
  useEffect(() => {
    const id = Number(productPreviewId || 0)
    if (!id || products.length === 0) return
    const found = products.find((x) => x.id === id)
    if (!found) return
    window.setTimeout(() => {
      setSelectedProduct(found)
      document.getElementById('store-browse')?.scrollIntoView({ behavior: 'smooth' })
    }, 120)
  }, [productPreviewId, products])

  useEffect(() => {
    setModalImageIndex(0)
  }, [selectedProduct?.id])

  const bumpCart = () => {
    // Used by header animation; also helps QA notice successful add.
    window.dispatchEvent(new CustomEvent('omaru:cart:add'))
  }

  /* ── Filtered + sorted products ── */
  const filteredProducts = useMemo(() => {
    const base = products.filter((p) => {
      const match = `${p.name} ${p.size}`.toLowerCase().includes(query.toLowerCase())
      const cat = category === 'All' || p.category === category
      return match && cat
    })
    if (sortBy === 'price-low') return [...base].sort((a, b) => a.price - b.price)
    if (sortBy === 'price-high') return [...base].sort((a, b) => b.price - a.price)
    return [...base].sort((a, b) => a.name.localeCompare(b.name))
  }, [category, products, query, sortBy])

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize))
  const paginatedProducts = useMemo(
    () => filteredProducts.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [currentPage, filteredProducts],
  )

  useEffect(() => {
    window.setTimeout(() => setCurrentPage(1), 0)
  }, [query, category, sortBy])
  useEffect(() => {
    if (currentPage > totalPages) window.setTimeout(() => setCurrentPage(totalPages), 0)
  }, [currentPage, totalPages])

  const [smUp, setSmUp] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 640px)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 640px)')
    const sync = () => setSmUp(mq.matches); sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const pageTokens = useMemo(
    () => paginationItems(totalPages, currentPage, smUp ? 2 : 1),
    [totalPages, currentPage, smUp],
  )

  const closeModal = () => {
    setSelectedProduct(null)
    if (searchParams.get('product')) {
      const next = new URLSearchParams(searchParams)
      next.delete('product'); setSearchParams(next, { replace: true })
    }
  }

  /* ── Featured grid: first 5 products ── */
  const [featLarge, featMed, small1, small2, small3] = products

  return (
    <>
      <Seo
        title="Farm Store | Omaru — Organic, Homemade Pantry Goods"
        description="Organic, homemade pickles, herbs & spices, chutneys and pantry favourites — year-round production from Omaru Farm, Phillip Island."
        path="/store"
        image="/images/products/20260311_130334.jpg"
      />

      <main>

        {/* ══════════════════════════════════════════
            HERO — warm pantry interior, centered text
        ══════════════════════════════════════════ */}
        <section className="relative flex min-h-[60vh] items-center justify-center overflow-hidden">
          <ResponsivePicture
            src="/images/products/20260311_130334.jpg"
            alt="Omaru Farm Store — organic homemade pickles, herbs, spices and chutneys"
            className="absolute inset-0 h-full w-full object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/45 to-black/60" />

          <div className="relative z-10 px-6 py-24 text-center">
            <motion.p
              className="mb-4 font-body text-[0.68rem] font-semibold uppercase tracking-[0.34em] text-gold"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              {pageContent.heroKicker.trim() || 'Omaru Farm Store'}
            </motion.p>
            <motion.h1
              className="hero-headline mx-auto max-w-3xl font-heading text-[2.5rem] font-semibold leading-[1.06] tracking-[-0.03em] text-white sm:text-5xl md:text-[3.5rem]"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              {pageContent.heroTitle.trim() ? (
                pageContent.heroTitle
              ) : (
                <>
                  Organic &amp; Homemade,<br />
                  <span className="italic text-gold">Grown with Intent</span>
                </>
              )}
            </motion.h1>
            <motion.p
              className="mx-auto mt-5 max-w-lg font-body text-base leading-[1.75] text-white/82"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35 }}
            >
              {pageContent.heroLead.trim() ||
                'We have year-round production of pickles, herbs & spices, chutneys and more — every jar and blend made by hand on the farm.'}
            </motion.p>
            <motion.div
              className="mx-auto mt-5 flex flex-wrap items-center justify-center gap-2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.42 }}
            >
              {['Organic', 'Homemade', 'Grown with Intent'].map((label) => (
                <span
                  key={label}
                  className="rounded-sm border border-white/25 bg-white/10 px-3 py-1 font-body text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-white/90 backdrop-blur-sm"
                >
                  {label}
                </span>
              ))}
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.48 }}
              className="mt-8"
            >
              <a
                href="#store-browse"
                className="inline-flex h-11 items-center rounded-sm px-10 font-body text-sm font-semibold uppercase tracking-[0.14em] text-white transition hover:brightness-105"
                style={{ background: GOLD_GRADIENT }}
              >
                Browse Collection
              </a>
            </motion.div>
          </div>
        </section>

        <PromotionsStrip placement="store" />

        {/* ══════════════════════════════════════════
            INFO STRIP
        ══════════════════════════════════════════ */}
        <section className="bg-white">
          <motion.div className="mx-auto grid max-w-[92vw] gap-6 px-5 py-8 sm:grid-cols-2 lg:grid-cols-4">
            <motion.div className="flex items-start gap-3">
              <Leaf className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden />
              <motion.div>
                <p className="font-body text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-charcoal">
                  Organic &amp; Homemade
                </p>
                <p className="mt-1 font-body text-xs leading-relaxed text-stone">
                  Every jar and blend is made by hand on the farm, with organic ingredients where possible.
                </p>
              </motion.div>
            </motion.div>
            <motion.div className="flex items-start gap-3">
              <Wheat className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden />
              <motion.div>
                <p className="font-body text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-charcoal">
                  Grown with Intent
                </p>
                <p className="mt-1 font-body text-xs leading-relaxed text-stone">
                  Pickles, herbs &amp; spices, chutneys and more — available throughout the year.
                </p>
              </motion.div>
            </motion.div>
            <motion.div className="flex items-start gap-3">
              <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden />
              <motion.div>
                <p className="font-body text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-charcoal">
                  Trading Hours
                </p>
                <p className="mt-1 font-body text-xs text-stone">{contactHours.hoursStore}</p>
              </motion.div>
            </motion.div>
            <motion.div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden />
              <motion.div>
                <p className="font-body text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-charcoal">
                  Find Us
                </p>
                <p className="mt-1 font-body text-xs text-stone">
                  776 Ventnor Road, Ventnor, Phillip Island VIC 3922
                </p>
                <div className="mt-2">
                  <EnquiryPhoneLink className="text-xs" />
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        </section>

        {/* ══════════════════════════════════════════
            ARTISANAL COLLECTIONS — editorial grid
        ══════════════════════════════════════════ */}
        <section id="store-browse" className="bg-surface py-20 md:py-28">
          <div className="mx-auto max-w-[92vw] scroll-mt-24 px-5">

            {/* Section header + category filter tabs */}
            <div className="mb-10 flex flex-wrap items-start justify-between gap-6">
              <motion.div
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.4 }}
                custom={0}
                variants={fadeUp}
              >
                <h2 className="font-heading text-4xl font-semibold leading-[1.07] tracking-[-0.025em] text-charcoal md:text-5xl">
                  Homemade Pantry Collections
                </h2>
                <p className="mt-2 max-w-md font-body text-sm leading-[1.75] text-stone">
                  Organic, homemade pickles, herbs &amp; spices, chutneys and pantry favourites — crafted year-round on the farm.
                </p>
              </motion.div>

              {/* Category tabs */}
              <motion.div
                className="flex flex-wrap gap-2"
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.4 }}
                custom={0.08}
                variants={fadeUp}
              >
                {categories.slice(0, 6).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`rounded-sm px-4 py-2 font-body text-[0.7rem] font-semibold uppercase tracking-[0.18em] transition ${
                      category === cat
                        ? 'text-white'
                        : 'bg-white text-stone hover:text-charcoal'
                    }`}
                    style={category === cat ? { background: GOLD_GRADIENT } : {}}
                  >
                    {cat === 'All' ? 'All Products' : cat}
                  </button>
                ))}
                {categories.length > 7 && (
                  <button
                    onClick={() => setCategory('All')}
                    className="rounded-sm bg-white px-4 py-2 font-body text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-stone transition hover:text-charcoal"
                  >
                    More
                  </button>
                )}
              </motion.div>
            </div>

            {/* ── Featured editorial grid (top 5 products) ── */}
            {category === 'All' && !query && (
              <div className="mb-12 space-y-4">
                {/* Row 1: large + medium */}
                <div className="grid gap-4 md:grid-cols-3">

                  {/* Large featured card */}
                  {featLarge && (
                    <motion.div
                      className="group relative cursor-pointer overflow-hidden rounded-sm md:col-span-2"
                      style={{ minHeight: 340 }}
                      onClick={() => setSelectedProduct(featLarge)}
                      initial="hidden"
                      whileInView="show"
                      viewport={{ once: true, amount: 0.15 }}
                      custom={0}
                      variants={fadeUp}
                    >
                      <img
                        src={imgFor(featLarge.image, 0)}
                        alt={featLarge.name}
                        className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-estate/85 via-estate/30 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-7">
                        <p className="font-body text-[0.6rem] font-semibold uppercase tracking-[0.3em] text-gold">
                          Estate-Grown
                        </p>
                        <h3 className="mt-2 max-w-xs font-heading text-2xl font-semibold leading-tight text-white">
                          {featLarge.name}
                        </h3>
                        <p className="mt-2 max-w-xs font-body text-xs leading-relaxed text-white/65">
                          Cold-pressed from our own Omaru grove. Single-origin, unfiltered and exceptionally fresh.
                        </p>
                        <div className="mt-4 flex flex-wrap items-center gap-3">
                          <span className="font-heading text-xl font-semibold text-white">
                            ${featLarge.price.toFixed(2)}
                          </span>
                          {stockStatusText(featLarge.stockQty) ? (
                            <span
                              className={`font-body text-[0.65rem] font-semibold uppercase tracking-[0.14em] ${
                                (featLarge.stockQty ?? 0) <= 0 ? 'text-red-200' : 'text-amber-200'
                              }`}
                            >
                              {stockStatusText(featLarge.stockQty)}
                            </span>
                          ) : null}
                          <button
                            type="button"
                            className={CART_BTN_CLASS}
                            style={{ background: CART_BTN_BG }}
                            disabled={!featLarge.id || (featLarge.stockQty !== undefined && featLarge.stockQty <= 0)}
                            onClick={(e) => {
                              e.stopPropagation()
                              if (!featLarge.id) return
                              addItem({
                                productId: featLarge.id,
                                name: featLarge.name,
                                size: featLarge.size,
                                price: featLarge.price,
                                image: featLarge.image,
                              })
                              bumpCart()
                            }}
                          >
                            Add to cart
                          </button>
                          <span className="inline-flex items-center gap-1 font-body text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-white/60 transition group-hover:text-gold">
                            Details <ArrowRight className="h-3 w-3" aria-hidden />
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Medium featured card */}
                  {featMed && (
                    <motion.div
                      className="group cursor-pointer overflow-hidden rounded-sm bg-white"
                      onClick={() => setSelectedProduct(featMed)}
                      initial="hidden"
                      whileInView="show"
                      viewport={{ once: true, amount: 0.15 }}
                      custom={0.1}
                      variants={fadeUp}
                    >
                      <div className="overflow-hidden" style={{ height: 220 }}>
                        <img
                          src={imgFor(featMed.image, 1)}
                          alt={featMed.name}
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                          loading="lazy"
                        />
                      </div>
                      <div className="p-6">
                        <p className="font-body text-[0.6rem] font-semibold uppercase tracking-[0.3em] text-gold">
                          {featMed.category}
                        </p>
                        <h3 className="mt-2 font-heading text-xl font-semibold leading-tight text-charcoal">
                          {featMed.name}
                        </h3>
                        <p className="mt-1.5 font-body text-xs leading-relaxed text-stone">
                          Raw, unfiltered richness reflecting the diverse flora of the Ventnor coastline.
                        </p>
                        <p className="mt-3 font-body text-sm font-semibold text-charcoal">
                          ${featMed.price.toFixed(2)}
                        </p>
                        <StockHint stockQty={featMed.stockQty} className="mt-1.5" />
                        <button
                          type="button"
                          className={`mt-3 w-full ${CART_BTN_CLASS}`}
                          style={{ background: CART_BTN_BG }}
                          disabled={!featMed.id || (featMed.stockQty !== undefined && featMed.stockQty <= 0)}
                          onClick={(e) => {
                            e.stopPropagation()
                            if (!featMed.id) return
                            addItem({
                              productId: featMed.id,
                              name: featMed.name,
                              size: featMed.size,
                              price: featMed.price,
                              image: featMed.image,
                            })
                            bumpCart()
                          }}
                        >
                          Add to cart
                        </button>
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* Row 2: three small cards */}
                <div className="grid gap-4 sm:grid-cols-3">
                  {[small1, small2, small3].map((p, i) =>
                    p ? (
                      <motion.div
                        key={p.name}
                        className="group cursor-pointer overflow-hidden rounded-sm bg-white"
                        onClick={() => setSelectedProduct(p)}
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true, amount: 0.1 }}
                        custom={(i + 2) * 0.08}
                        variants={fadeUp}
                      >
                        <div className="overflow-hidden">
                          <img
                            src={imgFor(p.image, i + 2)}
                            alt={p.name}
                            className="h-40 w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                            loading="lazy"
                          />
                        </div>
                        <div className="p-5">
                          <p className="font-body text-[0.58rem] font-semibold uppercase tracking-[0.26em] text-gold">
                            {p.category}
                          </p>
                          <h3 className="mt-1.5 font-body text-sm font-semibold leading-snug text-charcoal">
                            {p.name}
                          </h3>
                          <p className="mt-1 font-body text-sm text-stone">${p.price.toFixed(2)}</p>
                          <StockHint stockQty={p.stockQty} className="mt-1" />
                          <button
                            type="button"
                            className={`mt-3 w-full ${CART_BTN_CLASS}`}
                            style={{ background: CART_BTN_BG }}
                            disabled={!p.id || (p.stockQty !== undefined && p.stockQty <= 0)}
                            onClick={(e) => {
                              e.stopPropagation()
                              if (!p.id) return
                              addItem({
                                productId: p.id,
                                name: p.name,
                                size: p.size,
                                price: p.price,
                                image: p.image,
                              })
                              bumpCart()
                            }}
                          >
                            Add to cart
                          </button>
                        </div>
                      </motion.div>
                    ) : null,
                  )}
                </div>
              </div>
            )}

            {/* ── Search + Sort bar ── */}
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone/40" aria-hidden />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search products…"
                  className="h-10 w-full rounded-sm border-b border-stone/25 bg-white pl-9 pr-4 font-body text-sm text-charcoal placeholder-stone/40 outline-none focus:border-gold"
                />
              </div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'name' | 'price-low' | 'price-high')}
                className="h-10 rounded-sm border-b border-stone/25 bg-white px-3 font-body text-sm text-stone outline-none focus:border-gold"
              >
                <option value="name">Name A–Z</option>
                <option value="price-low">Price Low–High</option>
                <option value="price-high">Price High–Low</option>
              </select>
            </div>

            {/* All category tabs (small) */}
            <div className="mb-6 flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`rounded-sm px-3 py-1.5 font-body text-[0.65rem] font-semibold uppercase tracking-[0.16em] transition ${
                    category === cat
                      ? 'text-white'
                      : 'bg-white text-stone hover:text-charcoal'
                  }`}
                  style={category === cat ? { background: GOLD_GRADIENT } : {}}
                >
                  {cat === 'All' ? 'All Products' : cat}
                </button>
              ))}
            </div>

            <p className="mb-6 font-body text-xs text-stone">
              Showing {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''}
            </p>

            {/* ── Full paginated grid ── */}
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {paginatedProducts.map((product, index) => (
                <motion.div
                  key={product.id ?? `${product.name}-${index}`}
                  className="group cursor-pointer overflow-hidden rounded-sm bg-white transition hover:-translate-y-0.5"
                  onClick={() => setSelectedProduct(product)}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: (index % 12) * 0.03 }}
                >
                  <div className="relative overflow-hidden">
                    <img
                      src={imgFor(product.image, index)}
                      alt={product.name}
                      className="h-56 w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                      loading="lazy"
                    />
                    {(product.images?.length ?? 0) > 1 ? (
                      <div className="absolute left-3 top-3 rounded-sm bg-white/90 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-stone shadow-sm">
                        {product.images!.length} photos
                      </div>
                    ) : null}
                  </div>
                  <div className="p-5">
                    <p className="font-body text-[0.58rem] font-semibold uppercase tracking-[0.22em] text-gold">
                      {product.category}
                    </p>
                    <h3 className="mt-1.5 font-body text-sm font-semibold leading-snug text-charcoal">
                      {product.name}
                    </h3>
                    <p className="mt-0.5 font-body text-xs text-stone">{product.size}</p>
                    <p className="mt-2 font-heading text-lg font-semibold text-charcoal">
                      ${product.price.toFixed(2)}
                    </p>
                    <StockHint stockQty={product.stockQty} className="mt-1" />
                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        aria-label={`Add ${product.name} to cart`}
                        className="inline-flex h-10 flex-1 items-center justify-center rounded-sm px-2 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-white shadow-[0_2px_10px_rgba(26,21,16,0.18)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
                        style={{ background: CART_BTN_BG }}
                        disabled={!product.id || (product.stockQty !== undefined && product.stockQty <= 0)}
                        onClick={(e) => {
                          e.stopPropagation()
                          if (!product.id) return
                          if (product.stockQty !== undefined && product.stockQty <= 0) return
                          addItem({
                            productId: product.id,
                            name: product.name,
                            size: product.size,
                            price: product.price,
                            image: product.image,
                          })
                          bumpCart()
                        }}
                      >
                        Add to cart
                      </button>
                      <button
                        type="button"
                        aria-label={`View details for ${product.name}`}
                        className="inline-flex h-10 flex-1 items-center justify-center rounded-sm border border-parchment bg-white px-2 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-charcoal transition hover:border-gold hover:text-gold"
                        onClick={(e) => {
                          e.stopPropagation()
                          setSelectedProduct(product)
                        }}
                      >
                        Details
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* ── Pagination ── */}
            {totalPages > 1 && (
              <div className="mt-12 flex items-center justify-center gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="rounded-sm border border-stone/20 bg-white px-4 py-2 font-body text-xs font-semibold uppercase tracking-[0.14em] text-stone transition hover:border-gold hover:text-gold disabled:opacity-30"
                >
                  Prev
                </button>
                {pageTokens.map((token, idx) =>
                  token === 'ellipsis' ? (
                    <span key={`e-${idx}`} className="px-1 text-sm text-stone/40">…</span>
                  ) : (
                    <button
                      key={token}
                      onClick={() => setCurrentPage(token)}
                      aria-current={token === currentPage ? 'page' : undefined}
                      className="h-9 min-w-9 rounded-sm font-body text-xs font-semibold transition"
                      style={
                        token === currentPage
                          ? { background: GOLD_GRADIENT, color: '#fff' }
                          : { background: '#fff', color: '#7a7469', border: '1px solid rgba(0,0,0,0.1)' }
                      }
                    >
                      {token}
                    </button>
                  ),
                )}
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="rounded-sm border border-stone/20 bg-white px-4 py-2 font-body text-xs font-semibold uppercase tracking-[0.14em] text-stone transition hover:border-gold hover:text-gold disabled:opacity-30"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </section>

        {/* ══════════════════════════════════════════
            PHILOSOPHY QUOTE
        ══════════════════════════════════════════ */}
        <section className="bg-surface-low py-24 md:py-32">
          <motion.div
            className="mx-auto max-w-2xl px-6 text-center"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.4 }}
            custom={0}
            variants={fadeUp}
          >
            <div className="mx-auto mb-8 flex h-12 w-12 items-center justify-center">
              <Wheat className="h-8 w-8 text-gold" aria-hidden />
            </div>
            <blockquote className="font-heading text-2xl font-semibold italic leading-[1.45] tracking-[-0.01em] text-charcoal md:text-3xl">
              &ldquo;The finest pantry goods are organic, homemade, and made with patience — from our farm to your table, all year round.&rdquo;
            </blockquote>
            <p className="mt-6 font-body text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-gold">
              The Omaru Philosophy
            </p>
          </motion.div>
        </section>

      </main>

      {/* ══════════════════════════════════════════
          PRODUCT QUICK-VIEW MODAL
      ══════════════════════════════════════════ */}
      <AnimatePresence>
        {selectedProduct && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-estate/55 p-4 backdrop-blur-sm"
            onClick={closeModal}
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-2xl overflow-hidden rounded-sm bg-white shadow-[0_40px_90px_rgba(26,18,8,0.35)]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={closeModal}
                className="absolute right-4 top-4 z-10 text-stone transition hover:text-charcoal"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="grid md:grid-cols-2">
                {/* Image panel */}
                <div className="bg-surface p-6 md:min-h-72">
                  {(() => {
                    const index = products.indexOf(selectedProduct)
                    const raw = (selectedProduct.images ?? []).filter(Boolean)
                    const candidatePaths = raw.length ? raw : (selectedProduct.image ? [selectedProduct.image] : [])
                    const urls = candidatePaths.length
                      ? candidatePaths.map((p) => productImageUrl(p))
                      : [imgFor(selectedProduct.image, index)]
                    const active = urls[Math.min(modalImageIndex, urls.length - 1)]!

                    return (
                      <div className="space-y-4">
                        <div className="flex items-center justify-center">
                          <img src={active} alt={selectedProduct.name} className="max-h-[320px] w-full rounded-sm object-contain" />
                        </div>
                        {urls.length > 1 ? (
                          <div className="flex flex-wrap gap-2">
                            {urls.map((u, i) => (
                              <button
                                key={`${u}-${i}`}
                                type="button"
                                onClick={() => setModalImageIndex(i)}
                                className={[
                                  'h-14 w-14 overflow-hidden rounded-sm border bg-white',
                                  i === modalImageIndex
                                    ? 'border-gold shadow-[0_0_0_2px_rgba(205,163,73,0.14)]'
                                    : 'border-parchment/70',
                                ].join(' ')}
                                aria-label={`View image ${i + 1}`}
                              >
                                <img src={u} alt="" className="h-full w-full object-cover" />
                              </button>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    )
                  })()}
                </div>

                {/* Details panel */}
                <div className="flex flex-col justify-center p-8">
                  <div className="inline-flex items-center gap-2">
                    <PackageSearch className="h-3.5 w-3.5 text-gold" aria-hidden />
                    <span className="font-body text-[0.6rem] font-semibold uppercase tracking-[0.26em] text-gold">
                      Product details
                    </span>
                  </div>
                  <h3 className="mt-3 font-heading text-3xl font-semibold leading-tight text-charcoal">
                    {selectedProduct.name}
                  </h3>

                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="rounded-sm bg-sand px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-stone">
                      {selectedProduct.category}
                    </span>
                    <span className="rounded-sm bg-sand px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-stone">
                      {selectedProduct.size}
                    </span>
                    <StockHint stockQty={selectedProduct.stockQty} className="ml-1 text-[11px]" />
                  </div>

                  <p className="mt-5 font-body text-sm leading-relaxed text-stone">
                    {selectedProduct.description?.trim()
                      ? selectedProduct.description
                      : 'Handcrafted with farm-inspired quality, rich natural flavour and premium ingredients.'}
                  </p>

                  <div className="mt-6 flex items-end justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-stone/70">
                        Price
                      </p>
                      <p className="font-heading text-3xl font-semibold text-charcoal">
                        ${selectedProduct.price.toFixed(2)} <span className="text-sm text-stone">AUD</span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 space-y-3">
                    <button
                      type="button"
                      className={CART_BTN_CLASS_LG}
                      style={{ background: CART_BTN_BG }}
                      disabled={!selectedProduct.id || (selectedProduct.stockQty !== undefined && selectedProduct.stockQty <= 0)}
                      onClick={() => {
                        if (!selectedProduct.id) return
                        if (selectedProduct.stockQty !== undefined && selectedProduct.stockQty <= 0) return
                        addItem({
                          productId: selectedProduct.id,
                          name: selectedProduct.name,
                          size: selectedProduct.size,
                          price: selectedProduct.price,
                          image: selectedProduct.image,
                        })
                        bumpCart()
                        closeModal()
                      }}
                    >
                      Add to cart
                    </button>
                    <button
                      type="button"
                      onClick={closeModal}
                      className="w-full rounded-sm border border-parchment bg-white px-4 py-3 text-sm font-semibold text-stone transition hover:border-gold hover:text-gold"
                    >
                      Continue shopping
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
