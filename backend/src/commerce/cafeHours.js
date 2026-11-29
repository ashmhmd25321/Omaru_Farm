/**
 * Café Omaru opening hours and 15-minute arrival slots.
 *
 * Friday: 11:00–14:00 and 17:00–20:00
 * Saturday / Sunday: 11:00–21:00
 */

/** JS getDay(): Sun=0 … Sat=6 */
export const CAFE_OPEN_DAYS_DEFAULT = [5, 6, 0] // Fri, Sat, Sun

const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** @type {Record<number, Array<{ start: string, end: string, period: 'lunch' | 'dinner' }>>} */
const OPEN_WINDOWS = {
  5: [
    { start: '11:00', end: '14:00', period: 'lunch' },
    { start: '17:00', end: '20:00', period: 'dinner' },
  ],
  6: [{ start: '11:00', end: '21:00', period: 'lunch' }], // continuous; period derived by time
  0: [{ start: '11:00', end: '21:00', period: 'lunch' }],
}

export function weekdayFromISODate(isoDate) {
  const d = new Date(`${String(isoDate).slice(0, 10)}T12:00:00`)
  return Number.isNaN(d.getTime()) ? -1 : d.getDay()
}

export function weekdayName(day) {
  return WEEKDAY_NAMES[day] ?? 'this day'
}

/** Minutes since midnight for HH:MM */
export function timeToMinutes(hhmm) {
  const m = String(hhmm ?? '').trim().match(/^(\d{1,2}):(\d{2})$/)
  if (!m) return null
  const h = Number(m[1])
  const min = Number(m[2])
  if (!Number.isInteger(h) || !Number.isInteger(min) || h < 0 || h > 23 || min < 0 || min > 59) {
    return null
  }
  return h * 60 + min
}

export function minutesToTime(total) {
  const h = Math.floor(total / 60)
  const m = total % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function normalizeArrivalTime(value) {
  const mins = timeToMinutes(value)
  if (mins == null) return ''
  return minutesToTime(mins)
}

export function formatArrivalLabel(hhmm) {
  const mins = timeToMinutes(hhmm)
  if (mins == null) return String(hhmm ?? '')
  const h24 = Math.floor(mins / 60)
  const m = mins % 60
  const suffix = h24 >= 12 ? 'pm' : 'am'
  const h12 = h24 % 12 || 12
  return m === 0 ? `${h12}:00 ${suffix}` : `${h12}:${String(m).padStart(2, '0')} ${suffix}`
}

/** Windows for a calendar day (empty if closed). */
export function cafeWindowsForDate(isoDate) {
  const day = weekdayFromISODate(isoDate)
  return OPEN_WINDOWS[day] ? OPEN_WINDOWS[day].map((w) => ({ ...w })) : []
}

/**
 * 15-minute arrival options for a date.
 * Last seating is 15 minutes before each window end.
 */
export function cafeArrivalTimesForDate(isoDate) {
  const windows = cafeWindowsForDate(isoDate)
  const times = []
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

/**
 * Map arrival time → lunch/dinner capacity bucket.
 * Fri lunch window → lunch; Fri dinner → dinner.
 * Sat/Sun continuous: before 17:00 → lunch pool, from 17:00 → dinner pool.
 */
export function cafeSlotFromArrival(isoDate, arrivalTime) {
  const arrival = normalizeArrivalTime(arrivalTime)
  const mins = timeToMinutes(arrival)
  if (mins == null) return null
  const day = weekdayFromISODate(isoDate)
  if (day === 5) {
    const lunch = OPEN_WINDOWS[5][0]
    const dinner = OPEN_WINDOWS[5][1]
    const lunchStart = timeToMinutes(lunch.start)
    const lunchEnd = timeToMinutes(lunch.end)
    const dinnerStart = timeToMinutes(dinner.start)
    const dinnerEnd = timeToMinutes(dinner.end)
    if (lunchStart != null && lunchEnd != null && mins >= lunchStart && mins < lunchEnd) return 'lunch'
    if (dinnerStart != null && dinnerEnd != null && mins >= dinnerStart && mins < dinnerEnd) return 'dinner'
    return null
  }
  if (day === 6 || day === 0) {
    const open = timeToMinutes('11:00')
    const close = timeToMinutes('21:00')
    if (open == null || close == null || mins < open || mins >= close) return null
    return mins < timeToMinutes('17:00') ? 'lunch' : 'dinner'
  }
  return null
}

export function isValidCafeArrival(isoDate, arrivalTime) {
  const arrival = normalizeArrivalTime(arrivalTime)
  if (!arrival) return false
  return cafeArrivalTimesForDate(isoDate).includes(arrival)
}

export function cafeHoursSummary() {
  return {
    openDays: CAFE_OPEN_DAYS_DEFAULT,
    openDayNames: CAFE_OPEN_DAYS_DEFAULT.map((d) => WEEKDAY_NAMES[d]),
    windows: {
      friday: [
        { start: '11:00', end: '14:00', label: '11:00 am – 2:00 pm' },
        { start: '17:00', end: '20:00', label: '5:00 pm – 8:00 pm' },
      ],
      saturday: [{ start: '11:00', end: '21:00', label: '11:00 am – 9:00 pm' }],
      sunday: [{ start: '11:00', end: '21:00', label: '11:00 am – 9:00 pm' }],
    },
    intervalMinutes: 15,
  }
}
