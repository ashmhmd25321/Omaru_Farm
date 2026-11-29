import { useCallback, useEffect, useState } from 'react'
import { Megaphone, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { apiUrl } from '@/utils/api'
import { productImageUrl } from '@/utils/productImage'

async function adminFetch<T>(path: string, token: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  if (token && token !== 'cookie-session') headers.Authorization = `Bearer ${token}`
  const res = await fetch(apiUrl(path), { ...init, credentials: 'include', headers })
  if (res.status === 204) return undefined as T
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error((data as { message?: string }).message ?? `Request failed (${res.status})`)
  return data as T
}

async function uploadImage(token: string, file: File): Promise<string> {
  const fd = new FormData()
  fd.append('file', file)
  const headers: Record<string, string> = {}
  if (token && token !== 'cookie-session') headers.Authorization = `Bearer ${token}`
  const res = await fetch(apiUrl('/api/admin/media/upload'), {
    method: 'POST',
    credentials: 'include',
    headers,
    body: fd,
  })
  const payload = (await res.json().catch(() => null)) as { message?: string; name?: string } | null
  if (!res.ok) throw new Error(payload?.message ?? 'Upload failed')
  if (!payload?.name) throw new Error('Upload failed')
  return `uploads/${payload.name}`
}

type Announcement = {
  enabled: boolean
  text: string
  linkLabel: string
  linkHref: string
}

type PageFields = {
  heroKicker: string
  heroTitle: string
  heroLead: string
  heroImage: string
}

type Pages = {
  home: PageFields
  cafe: PageFields
  store: PageFields
}

type Promotion = {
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
  isPublished: boolean
  sortOrder: number
}

const EMPTY_PROMO = {
  kind: 'promotion',
  placement: 'home',
  title: '',
  subtitle: '',
  body: '',
  image: '',
  ctaLabel: '',
  ctaHref: '',
  startsAt: '',
  endsAt: '',
  isPublished: true,
  sortOrder: '0',
}

const KIND_OPTIONS = [
  { value: 'promotion', label: 'Special offer' },
  { value: 'buffet', label: 'Buffet' },
  { value: 'event', label: 'Upcoming event' },
  { value: 'banner', label: 'Banner / poster' },
  { value: 'announcement', label: 'Announcement' },
] as const

const PLACEMENT_OPTIONS = [
  { value: 'global', label: 'All pages' },
  { value: 'home', label: 'Home' },
  { value: 'cafe', label: 'Café' },
  { value: 'store', label: 'Farm Store' },
] as const

export function AdminMarketingPanel({ token }: { token: string }) {
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [announcement, setAnnouncement] = useState<Announcement>({
    enabled: false,
    text: '',
    linkLabel: '',
    linkHref: '',
  })
  const [pages, setPages] = useState<Pages>({
    home: { heroKicker: '', heroTitle: '', heroLead: '', heroImage: '' },
    cafe: { heroKicker: '', heroTitle: '', heroLead: '', heroImage: '' },
    store: { heroKicker: '', heroTitle: '', heroLead: '', heroImage: '' },
  })
  const [promotions, setPromotions] = useState<Promotion[]>([])
  const [draft, setDraft] = useState(EMPTY_PROMO)
  const [editingId, setEditingId] = useState<number | null>(null)

  const load = useCallback(async () => {
    setError('')
    const [a, p, promos] = await Promise.all([
      adminFetch<Announcement>('/api/admin/content/announcement', token),
      adminFetch<Pages>('/api/admin/content/pages', token),
      adminFetch<Promotion[]>('/api/admin/promotions', token),
    ])
    setAnnouncement(a)
    setPages(p)
    setPromotions(promos)
  }, [token])

  useEffect(() => {
    void load().catch((e) => setError(e instanceof Error ? e.message : 'Failed to load marketing content'))
  }, [load])

  const saveAnnouncement = async () => {
    setError('')
    setMessage('')
    try {
      await adminFetch('/api/admin/content/announcement', token, {
        method: 'PUT',
        body: JSON.stringify(announcement),
      })
      setMessage('Site-wide announcement saved')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save announcement')
    }
  }

  const savePages = async () => {
    setError('')
    setMessage('')
    try {
      await adminFetch('/api/admin/content/pages', token, {
        method: 'PUT',
        body: JSON.stringify(pages),
      })
      setMessage('Page headings / banners saved — leave a field blank to keep the default website text')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save page content')
    }
  }

  const savePromo = async () => {
    setError('')
    setMessage('')
    try {
      const body = {
        kind: draft.kind,
        placement: draft.placement,
        title: draft.title,
        subtitle: draft.subtitle,
        body: draft.body,
        image: draft.image,
        ctaLabel: draft.ctaLabel,
        ctaHref: draft.ctaHref,
        startsAt: draft.startsAt || null,
        endsAt: draft.endsAt || null,
        isPublished: draft.isPublished,
        sortOrder: Number(draft.sortOrder) || 0,
      }
      if (editingId) {
        await adminFetch(`/api/admin/promotions/${editingId}`, token, {
          method: 'PUT',
          body: JSON.stringify(body),
        })
        setMessage('Promotion updated')
      } else {
        await adminFetch('/api/admin/promotions', token, {
          method: 'POST',
          body: JSON.stringify(body),
        })
        setMessage('Promotion created')
      }
      setDraft(EMPTY_PROMO)
      setEditingId(null)
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save promotion')
    }
  }

  const pageEditor = (key: keyof Pages, label: string) => (
    <Card key={key}>
      <CardHeader>
        <CardTitle>{label} headings &amp; banner</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-2 sm:grid-cols-2">
        <input
          className="field"
          placeholder="Kicker (small label above title)"
          value={pages[key].heroKicker}
          onChange={(e) => setPages((p) => ({ ...p, [key]: { ...p[key], heroKicker: e.target.value } }))}
        />
        <input
          className="field"
          placeholder="Headline (leave blank for default)"
          value={pages[key].heroTitle}
          onChange={(e) => setPages((p) => ({ ...p, [key]: { ...p[key], heroTitle: e.target.value } }))}
        />
        <textarea
          className="field min-h-20 sm:col-span-2"
          placeholder="Supporting sentence"
          value={pages[key].heroLead}
          onChange={(e) => setPages((p) => ({ ...p, [key]: { ...p[key], heroLead: e.target.value } }))}
        />
        <div className="sm:col-span-2 space-y-2">
          <input
            className="field"
            placeholder="Banner / hero image path (or upload below)"
            value={pages[key].heroImage}
            onChange={(e) => setPages((p) => ({ ...p, [key]: { ...p[key], heroImage: e.target.value } }))}
          />
          <input
            type="file"
            accept="image/*"
            className="block w-full text-xs text-stone"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              if (!file) return
              try {
                const path = await uploadImage(token, file)
                setPages((p) => ({ ...p, [key]: { ...p[key], heroImage: path } }))
                setMessage(`Uploaded ${label} banner`)
              } catch (err) {
                setError(err instanceof Error ? err.message : 'Upload failed')
              }
            }}
          />
          {pages[key].heroImage ? (
            <img
              src={productImageUrl(pages[key].heroImage)}
              alt=""
              className="mt-1 h-24 w-auto rounded border border-parchment object-cover"
            />
          ) : null}
        </div>
      </CardContent>
    </Card>
  )

  return (
    <div className="space-y-5">
      <p className="text-sm text-stone">
        Manage site-wide announcements, page headlines/banners, and dated promotions (offers, buffets, events).
        Opening hours are edited under <strong>Contact Details</strong> and appear across the website.
        Upload posters via the fields below or the <strong>Media Library</strong>.
      </p>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {message ? <p className="text-sm text-emerald-700">{message}</p> : null}

      <Card>
        <CardHeader className="flex flex-row items-center gap-2">
          <Megaphone className="h-4 w-4 text-gold" aria-hidden />
          <CardTitle>Site-wide announcement bar</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2 sm:grid-cols-2">
          <label className="inline-flex items-center gap-2 text-sm text-stone sm:col-span-2">
            <input
              type="checkbox"
              checked={announcement.enabled}
              onChange={(e) => setAnnouncement((a) => ({ ...a, enabled: e.target.checked }))}
            />
            Show announcement bar at the top of every page
          </label>
          <input
            className="field sm:col-span-2"
            placeholder="Announcement text"
            value={announcement.text}
            onChange={(e) => setAnnouncement((a) => ({ ...a, text: e.target.value }))}
          />
          <input
            className="field"
            placeholder="Link label (optional)"
            value={announcement.linkLabel}
            onChange={(e) => setAnnouncement((a) => ({ ...a, linkLabel: e.target.value }))}
          />
          <input
            className="field"
            placeholder="Link URL (e.g. /cafe or https://…)"
            value={announcement.linkHref}
            onChange={(e) => setAnnouncement((a) => ({ ...a, linkHref: e.target.value }))}
          />
          <div className="sm:col-span-2">
            <Button type="button" onClick={() => void saveAnnouncement()}>
              Save announcement
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {pageEditor('home', 'Home')}
        {pageEditor('cafe', 'Café')}
        {pageEditor('store', 'Farm Store')}
        <Button type="button" onClick={() => void savePages()}>
          Save page headings &amp; banners
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{editingId ? `Edit promotion #${editingId}` : 'Add promotion / offer / event'}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2 sm:grid-cols-2">
          <select
            className="field"
            value={draft.kind}
            onChange={(e) => setDraft((d) => ({ ...d, kind: e.target.value }))}
          >
            {KIND_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <select
            className="field"
            value={draft.placement}
            onChange={(e) => setDraft((d) => ({ ...d, placement: e.target.value }))}
          >
            {PLACEMENT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                Show on: {o.label}
              </option>
            ))}
          </select>
          <input
            className="field sm:col-span-2"
            placeholder="Title"
            value={draft.title}
            onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
          />
          <input
            className="field sm:col-span-2"
            placeholder="Subtitle"
            value={draft.subtitle}
            onChange={(e) => setDraft((d) => ({ ...d, subtitle: e.target.value }))}
          />
          <textarea
            className="field min-h-24 sm:col-span-2"
            placeholder="Details"
            value={draft.body}
            onChange={(e) => setDraft((d) => ({ ...d, body: e.target.value }))}
          />
          <input
            className="field"
            type="date"
            value={draft.startsAt}
            onChange={(e) => setDraft((d) => ({ ...d, startsAt: e.target.value }))}
            title="Start date (optional)"
          />
          <input
            className="field"
            type="date"
            value={draft.endsAt}
            onChange={(e) => setDraft((d) => ({ ...d, endsAt: e.target.value }))}
            title="End date (optional — auto-hides after this day)"
          />
          <input
            className="field"
            placeholder="Button label"
            value={draft.ctaLabel}
            onChange={(e) => setDraft((d) => ({ ...d, ctaLabel: e.target.value }))}
          />
          <input
            className="field"
            placeholder="Button link (/cafe, /store, …)"
            value={draft.ctaHref}
            onChange={(e) => setDraft((d) => ({ ...d, ctaHref: e.target.value }))}
          />
          <input
            className="field"
            placeholder="Image path"
            value={draft.image}
            onChange={(e) => setDraft((d) => ({ ...d, image: e.target.value }))}
          />
          <input
            className="field"
            placeholder="Sort order"
            value={draft.sortOrder}
            onChange={(e) => setDraft((d) => ({ ...d, sortOrder: e.target.value }))}
          />
          <input
            type="file"
            accept="image/*"
            className="block w-full text-xs text-stone sm:col-span-2"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              if (!file) return
              try {
                const path = await uploadImage(token, file)
                setDraft((d) => ({ ...d, image: path }))
                setMessage('Poster uploaded')
              } catch (err) {
                setError(err instanceof Error ? err.message : 'Upload failed')
              }
            }}
          />
          {draft.image ? (
            <img
              src={productImageUrl(draft.image)}
              alt=""
              className="h-28 w-auto rounded border border-parchment object-cover sm:col-span-2"
            />
          ) : null}
          <label className="inline-flex items-center gap-2 text-sm text-stone">
            <input
              type="checkbox"
              checked={draft.isPublished}
              onChange={(e) => setDraft((d) => ({ ...d, isPublished: e.target.checked }))}
            />
            Published (visible on website when dates allow)
          </label>
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <Button type="button" onClick={() => void savePromo()}>
              <Plus className="mr-1 h-4 w-4" aria-hidden />
              {editingId ? 'Update promotion' : 'Create promotion'}
            </Button>
            {editingId ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setEditingId(null)
                  setDraft(EMPTY_PROMO)
                }}
              >
                Cancel edit
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Current promotions ({promotions.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {promotions.length === 0 ? (
            <p className="text-sm text-stone">No promotions yet. Create one above.</p>
          ) : null}
          {promotions.map((p) => {
            const ended = p.endsAt && p.endsAt < new Date().toISOString().slice(0, 10)
            return (
              <div key={p.id} className="rounded-lg border border-parchment px-3 py-3 text-sm">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="font-semibold text-charcoal">
                      {p.title}{' '}
                      <span className="text-xs font-normal uppercase tracking-wide text-stone">
                        {p.kind} · {p.placement}
                        {!p.isPublished ? ' · unpublished' : ''}
                        {ended ? ' · ended' : ''}
                      </span>
                    </p>
                    {p.subtitle ? <p className="text-stone">{p.subtitle}</p> : null}
                    <p className="text-xs text-stone">
                      {p.startsAt || 'No start'} → {p.endsAt || 'No end'} · sort {p.sortOrder}
                    </p>
                  </div>
                  {p.image ? (
                    <img
                      src={productImageUrl(p.image)}
                      alt=""
                      className="h-16 w-16 rounded object-cover"
                    />
                  ) : null}
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-8 px-3 text-xs"
                    onClick={() => {
                      setEditingId(p.id)
                      setDraft({
                        kind: p.kind,
                        placement: p.placement,
                        title: p.title,
                        subtitle: p.subtitle,
                        body: p.body,
                        image: p.image,
                        ctaLabel: p.ctaLabel,
                        ctaHref: p.ctaHref,
                        startsAt: p.startsAt ?? '',
                        endsAt: p.endsAt ?? '',
                        isPublished: p.isPublished,
                        sortOrder: String(p.sortOrder),
                      })
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-8 px-3 text-xs"
                    onClick={async () => {
                      await adminFetch(`/api/admin/promotions/${p.id}`, token, {
                        method: 'PUT',
                        body: JSON.stringify({ ...p, isPublished: !p.isPublished }),
                      })
                      setMessage(p.isPublished ? 'Unpublished' : 'Published')
                      await load()
                    }}
                  >
                    {p.isPublished ? 'Unpublish' : 'Publish'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-8 border-red-300 px-3 text-xs text-red-700 hover:bg-red-50"
                    onClick={async () => {
                      if (!window.confirm(`Delete “${p.title}”?`)) return
                      await adminFetch(`/api/admin/promotions/${p.id}`, token, { method: 'DELETE' })
                      setMessage('Promotion deleted')
                      if (editingId === p.id) {
                        setEditingId(null)
                        setDraft(EMPTY_PROMO)
                      }
                      await load()
                    }}
                  >
                    <Trash2 className="mr-1 h-3.5 w-3.5" aria-hidden />
                    Delete
                  </Button>
                </div>
              </div>
            )
          })}
        </CardContent>
      </Card>
    </div>
  )
}
