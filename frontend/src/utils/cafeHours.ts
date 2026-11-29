/** Mirrors backend café hours — Fri / Sat / Sun with 15-minute arrivals. */

export const CAFE_OPEN_DAYS = [5, 6, 0] as const // Fri, Sat, Sun

type Window = { start: string; end: string }

const OPEN_WINDOWS: Record<number, Window[]> = {
  5: [
    { start: '11:00', end: '14:00' },
    { start: '17:00', end: '20:00' },
  ],
  6: [{ start: '11:00', end: '21:00' }],
  0: [{ start: '11:00', end: '21:00' }],
}

function timeToMinutes(hhmm: string): number | null {
  const m = String(hhmm ?? '').trim().match(/^(\d{1,2}):(\d{2})$/)
  if (!m) return null
  const h = Number(m[1])
  const min = Number(m[2])
  if (!Number.isInteger(h) || !Number.isInteger(min) || h < 0 || h > 23 || min < 0 || min > 59) return null
  return h * 60 + min
}

function minutesToTime(total: number): string {
  const h = Math.floor(total / 60)
  const m = total % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function weekdayFromISODate(isoDate: string): number {
  const d = new Date(`${String(isoDate).slice(0, 10)}T12:00:00`)
  return Number.isNaN(d.getTime()) ? -1 : d.getDay()
}

export function cafeArrivalTimesForDate(isoDate: string): string[] {
  const day = weekdayFromISODate(isoDate)
  const windows = OPEN_WINDOWS[day] ?? []
  const times: string[] = []
  for (const w of windows) {
    const start = timeToMinutes(w.start)
    const end = timeToMinutes(w.end)
    if (start == null || end == null || end <= start) continue
    for (let t = start; t + 15 <= end; t += 15) {
      times.push(minutesToTime(t))
    }
  }
  return times
}

export function formatArrivalLabel(hhmm: string): string {
  const mins = timeToMinutes(hhmm)
  if (mins == null) return hhmm
  const h24 = Math.floor(mins / 60)
  const m = mins % 60
  const suffix = h24 >= 12 ? 'pm' : 'am'
  const h12 = h24 % 12 || 12
  return m === 0 ? `${h12}:00 ${suffix}` : `${h12}:${String(m).padStart(2, '0')} ${suffix}`
}

export function cafeSlotFromArrival(isoDate: string, arrivalTime: string): 'lunch' | 'dinner' | null {
  const mins = timeToMinutes(arrivalTime)
  if (mins == null) return null
  const day = weekdayFromISODate(isoDate)
  if (day === 5) {
    if (mins >= timeToMinutes('11:00')! && mins < timeToMinutes('14:00')!) return 'lunch'
    if (mins >= timeToMinutes('17:00')! && mins < timeToMinutes('20:00')!) return 'dinner'
    return null
  }
  if (day === 6 || day === 0) {
    if (mins < timeToMinutes('11:00')! || mins >= timeToMinutes('21:00')!) return null
    return mins < timeToMinutes('17:00')! ? 'lunch' : 'dinner'
  }
  return null
}

export const CAFE_HOURS_COPY = {
  friday: 'Fri: 11:00 am - 2:00 pm & 5:00 pm - 8:00 pm',
  weekend: 'Sat-Sun: 11:00 am - 9:00 pm',
  short: 'Fri 11am-2pm & 5-8pm · Sat-Sun 11am-9pm',
}
