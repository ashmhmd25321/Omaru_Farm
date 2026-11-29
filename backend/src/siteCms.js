/**
 * Site marketing CMS — promotions, banners, announcements, page headlines.
 * Reuses admin_settings for page singletons; promotions live in their own table.
 */

import { pool } from './db.js'

export const DEFAULT_PAGE_CONTENT = {
  home: {
    heroKicker: '',
    heroTitle: '',
    heroLead: '',
    heroImage: '',
  },
  cafe: {
    heroKicker: '',
    heroTitle: '',
    heroLead: '',
    heroImage: '',
  },
  store: {
    heroKicker: '',
    heroTitle: '',
    heroLead: '',
    heroImage: '',
  },
}

export const DEFAULT_ANNOUNCEMENT = {
  enabled: false,
  text: '',
  linkLabel: '',
  linkHref: '',
}

const PROMO_KINDS = new Set(['promotion', 'announcement', 'event', 'buffet', 'banner'])
const PROMO_PLACEMENTS = new Set(['global', 'home', 'cafe', 'store'])

function todayISO() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function normalizePromoBody(body = {}, toNumber) {
  const kind = String(body.kind ?? 'promotion').toLowerCase()
  const placement = String(body.placement ?? 'global').toLowerCase()
  const startsAt = body.startsAt ? String(body.startsAt).slice(0, 10) : null
  const endsAt = body.endsAt ? String(body.endsAt).slice(0, 10) : null
  return {
    kind: PROMO_KINDS.has(kind) ? kind : 'promotion',
    placement: PROMO_PLACEMENTS.has(placement) ? placement : 'global',
    title: String(body.title ?? '').trim().slice(0, 180),
    subtitle: String(body.subtitle ?? '').trim().slice(0, 255),
    body: String(body.body ?? '').trim().slice(0, 4000),
    image: String(body.image ?? '').trim().slice(0, 500),
    ctaLabel: String(body.ctaLabel ?? '').trim().slice(0, 80),
    ctaHref: String(body.ctaHref ?? '').trim().slice(0, 500),
    startsAt: startsAt && /^\d{4}-\d{2}-\d{2}$/.test(startsAt) ? startsAt : null,
    endsAt: endsAt && /^\d{4}-\d{2}-\d{2}$/.test(endsAt) ? endsAt : null,
    isPublished: body.isPublished === false || body.isPublished === 0 || body.isPublished === '0' ? 0 : 1,
    sortOrder: toNumber(body.sortOrder, 0),
  }
}

function mapPromoRow(row) {
  return {
    id: row.id,
    kind: row.kind,
    placement: row.placement,
    title: row.title,
    subtitle: row.subtitle ?? '',
    body: row.body ?? '',
    image: row.image ?? '',
    ctaLabel: row.ctaLabel ?? '',
    ctaHref: row.ctaHref ?? '',
    startsAt: row.startsAt ? String(row.startsAt).slice(0, 10) : null,
    endsAt: row.endsAt ? String(row.endsAt).slice(0, 10) : null,
    isPublished: Boolean(row.isPublished),
    sortOrder: Number(row.sortOrder ?? 0),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }
}

const PROMO_SELECT = `
  SELECT id, kind, placement, title, subtitle, body, image,
         cta_label AS ctaLabel, cta_href AS ctaHref,
         starts_at AS startsAt, ends_at AS endsAt,
         is_published AS isPublished, sort_order AS sortOrder,
         created_at AS createdAt, updated_at AS updatedAt
  FROM site_promotions
`

export async function ensureSiteCmsSchema({ getSetting, setSetting }) {
  await setSetting('page_content', await getSetting('page_content', DEFAULT_PAGE_CONTENT))
  await setSetting('site_announcement', await getSetting('site_announcement', DEFAULT_ANNOUNCEMENT))

  await pool.query(`
    CREATE TABLE IF NOT EXISTS site_promotions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      kind VARCHAR(40) NOT NULL DEFAULT 'promotion',
      placement VARCHAR(40) NOT NULL DEFAULT 'global',
      title VARCHAR(180) NOT NULL,
      subtitle VARCHAR(255) DEFAULT '',
      body TEXT,
      image VARCHAR(500) DEFAULT '',
      cta_label VARCHAR(80) DEFAULT '',
      cta_href VARCHAR(500) DEFAULT '',
      starts_at DATE NULL,
      ends_at DATE NULL,
      is_published TINYINT(1) NOT NULL DEFAULT 1,
      sort_order INT NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_site_promotions_public (is_published, placement, sort_order),
      INDEX idx_site_promotions_dates (starts_at, ends_at)
    )
  `)
}

export function registerSiteCmsRoutes(app, { requireAdmin, getSetting, setSetting, toNumber, sendServerError }) {
  app.get('/api/content/announcement', async (_req, res) => {
    try {
      const value = {
        ...DEFAULT_ANNOUNCEMENT,
        ...(await getSetting('site_announcement', DEFAULT_ANNOUNCEMENT)),
      }
      res.json(value)
    } catch (error) {
      sendServerError(res, 'Failed to load announcement', error)
    }
  })

  app.get('/api/content/pages', async (_req, res) => {
    try {
      const stored = await getSetting('page_content', DEFAULT_PAGE_CONTENT)
      res.json({
        home: { ...DEFAULT_PAGE_CONTENT.home, ...(stored?.home ?? {}) },
        cafe: { ...DEFAULT_PAGE_CONTENT.cafe, ...(stored?.cafe ?? {}) },
        store: { ...DEFAULT_PAGE_CONTENT.store, ...(stored?.store ?? {}) },
      })
    } catch (error) {
      sendServerError(res, 'Failed to load page content', error)
    }
  })

  app.get('/api/content/promotions', async (req, res) => {
    try {
      const placement = String(req.query.placement ?? '').toLowerCase()
      const today = todayISO()
      const params = [today, today]
      let where = `
        WHERE is_published = 1
          AND (starts_at IS NULL OR starts_at <= ?)
          AND (ends_at IS NULL OR ends_at >= ?)
      `
      if (placement && PROMO_PLACEMENTS.has(placement)) {
        where += ` AND (placement = ? OR placement = 'global')`
        params.push(placement)
      }
      const [rows] = await pool.query(
        `${PROMO_SELECT} ${where} ORDER BY sort_order ASC, id DESC LIMIT 50`,
        params,
      )
      res.json((rows ?? []).map(mapPromoRow))
    } catch (error) {
      sendServerError(res, 'Failed to load promotions', error)
    }
  })

  app.get('/api/admin/content/announcement', requireAdmin, async (_req, res) => {
    try {
      res.json({
        ...DEFAULT_ANNOUNCEMENT,
        ...(await getSetting('site_announcement', DEFAULT_ANNOUNCEMENT)),
      })
    } catch (error) {
      sendServerError(res, 'Failed to load announcement', error)
    }
  })

  app.put('/api/admin/content/announcement', requireAdmin, async (req, res) => {
    try {
      const nextValue = {
        enabled: Boolean(req.body?.enabled),
        text: String(req.body?.text ?? '').trim().slice(0, 280),
        linkLabel: String(req.body?.linkLabel ?? '').trim().slice(0, 60),
        linkHref: String(req.body?.linkHref ?? '').trim().slice(0, 500),
      }
      await setSetting('site_announcement', nextValue)
      res.json({ ok: true, announcement: nextValue })
    } catch (error) {
      sendServerError(res, 'Failed to update announcement', error)
    }
  })

  app.get('/api/admin/content/pages', requireAdmin, async (_req, res) => {
    try {
      const stored = await getSetting('page_content', DEFAULT_PAGE_CONTENT)
      res.json({
        home: { ...DEFAULT_PAGE_CONTENT.home, ...(stored?.home ?? {}) },
        cafe: { ...DEFAULT_PAGE_CONTENT.cafe, ...(stored?.cafe ?? {}) },
        store: { ...DEFAULT_PAGE_CONTENT.store, ...(stored?.store ?? {}) },
      })
    } catch (error) {
      sendServerError(res, 'Failed to load page content', error)
    }
  })

  app.put('/api/admin/content/pages', requireAdmin, async (req, res) => {
    try {
      const pick = (src = {}) => ({
        heroKicker: String(src.heroKicker ?? '').trim().slice(0, 80),
        heroTitle: String(src.heroTitle ?? '').trim().slice(0, 160),
        heroLead: String(src.heroLead ?? '').trim().slice(0, 400),
        heroImage: String(src.heroImage ?? '').trim().slice(0, 500),
      })
      const nextValue = {
        home: pick(req.body?.home),
        cafe: pick(req.body?.cafe),
        store: pick(req.body?.store),
      }
      await setSetting('page_content', nextValue)
      res.json({ ok: true, pages: nextValue })
    } catch (error) {
      sendServerError(res, 'Failed to update page content', error)
    }
  })

  app.get('/api/admin/promotions', requireAdmin, async (_req, res) => {
    try {
      const [rows] = await pool.query(`${PROMO_SELECT} ORDER BY sort_order ASC, id DESC LIMIT 200`)
      res.json((rows ?? []).map(mapPromoRow))
    } catch (error) {
      sendServerError(res, 'Failed to load promotions', error)
    }
  })

  app.post('/api/admin/promotions', requireAdmin, async (req, res) => {
    try {
      const promo = normalizePromoBody(req.body, toNumber)
      if (!promo.title) return res.status(400).json({ message: 'Title is required' })
      const [result] = await pool.query(
        `INSERT INTO site_promotions
          (kind, placement, title, subtitle, body, image, cta_label, cta_href, starts_at, ends_at, is_published, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          promo.kind,
          promo.placement,
          promo.title,
          promo.subtitle,
          promo.body,
          promo.image,
          promo.ctaLabel,
          promo.ctaHref,
          promo.startsAt,
          promo.endsAt,
          promo.isPublished,
          promo.sortOrder,
        ],
      )
      const [rows] = await pool.query(`${PROMO_SELECT} WHERE id = ? LIMIT 1`, [result.insertId])
      res.status(201).json(mapPromoRow(rows[0]))
    } catch (error) {
      sendServerError(res, 'Failed to create promotion', error)
    }
  })

  app.put('/api/admin/promotions/:id', requireAdmin, async (req, res) => {
    const id = toNumber(req.params.id, 0)
    if (!id) return res.status(400).json({ message: 'Invalid id' })
    try {
      const promo = normalizePromoBody(req.body, toNumber)
      if (!promo.title) return res.status(400).json({ message: 'Title is required' })
      const [result] = await pool.query(
        `UPDATE site_promotions
         SET kind=?, placement=?, title=?, subtitle=?, body=?, image=?, cta_label=?, cta_href=?,
             starts_at=?, ends_at=?, is_published=?, sort_order=?
         WHERE id=?`,
        [
          promo.kind,
          promo.placement,
          promo.title,
          promo.subtitle,
          promo.body,
          promo.image,
          promo.ctaLabel,
          promo.ctaHref,
          promo.startsAt,
          promo.endsAt,
          promo.isPublished,
          promo.sortOrder,
          id,
        ],
      )
      if (!result.affectedRows) return res.status(404).json({ message: 'Promotion not found' })
      const [rows] = await pool.query(`${PROMO_SELECT} WHERE id = ? LIMIT 1`, [id])
      res.json(mapPromoRow(rows[0]))
    } catch (error) {
      sendServerError(res, 'Failed to update promotion', error)
    }
  })

  app.delete('/api/admin/promotions/:id', requireAdmin, async (req, res) => {
    const id = toNumber(req.params.id, 0)
    if (!id) return res.status(400).json({ message: 'Invalid id' })
    try {
      const [result] = await pool.query('DELETE FROM site_promotions WHERE id = ? LIMIT 1', [id])
      if (!result.affectedRows) return res.status(404).json({ message: 'Promotion not found' })
      res.json({ ok: true })
    } catch (error) {
      sendServerError(res, 'Failed to delete promotion', error)
    }
  })
}
