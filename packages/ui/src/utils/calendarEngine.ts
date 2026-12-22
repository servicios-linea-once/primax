export interface PXCalendarDate {
  readonly year: number
  readonly month: number
  readonly day: number
}

export interface PXCalendarRange {
  readonly start: PXCalendarDate
  readonly end: PXCalendarDate
}

export interface PXCalendarDay {
  readonly date: PXCalendarDate
  readonly iso: string
  readonly inCurrentMonth: boolean
  readonly isToday: boolean
  readonly isDisabled: boolean
  readonly isSelected: boolean
  readonly isInRange: boolean
}

export interface PXCalendarGridOptions {
  year: number
  month: number
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  today?: PXCalendarDate | null
  selected?: PXCalendarDate | readonly PXCalendarDate[] | null
  range?: PXCalendarRange | null
  min?: PXCalendarDate | null
  max?: PXCalendarDate | null
  isDateDisabled?: (date: PXCalendarDate) => boolean
}

const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})$/

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}

export function daysInMonth(year: number, month: number): number {
  if (!Number.isInteger(year) || !Number.isInteger(month)) return 0
  if (month < 1 || month > 12) return 0
  if (month === 2) return isLeapYear(year) ? 29 : 28
  if (month === 4 || month === 6 || month === 9 || month === 11) return 30
  return 31
}

export function isValidCalendarDate(date: PXCalendarDate): boolean {
  const maxDay = daysInMonth(date.year, date.month)
  return (
    maxDay > 0 &&
    Number.isInteger(date.day) &&
    date.day >= 1 &&
    date.day <= maxDay
  )
}

export function formatIsoDate(date: PXCalendarDate): string {
  const y = String(date.year).padStart(4, '0')
  const m = String(date.month).padStart(2, '0')
  const d = String(date.day).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseIsoDate(iso: string): PXCalendarDate | null {
  const match = ISO_RE.exec(iso.trim())
  if (!match) return null
  const date: PXCalendarDate = {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  }
  return isValidCalendarDate(date) ? date : null
}

export function compareCalendarDates(
  a: PXCalendarDate,
  b: PXCalendarDate,
): -1 | 0 | 1 {
  if (a.year !== b.year) return a.year < b.year ? -1 : 1
  if (a.month !== b.month) return a.month < b.month ? -1 : 1
  if (a.day !== b.day) return a.day < b.day ? -1 : 1
  return 0
}

function createUtcDate(year: number, month: number, day: number): Date {
  const utc = new Date(0)
  utc.setUTCFullYear(year, month - 1, day)
  utc.setUTCHours(0, 0, 0, 0)
  return utc
}

export function addDays(date: PXCalendarDate, amount: number): PXCalendarDate {
  const utc = createUtcDate(date.year, date.month, date.day + amount)
  return {
    year: utc.getUTCFullYear(),
    month: utc.getUTCMonth() + 1,
    day: utc.getUTCDate(),
  }
}

export function addMonths(
  date: PXCalendarDate,
  amount: number,
): PXCalendarDate {
  const total = date.year * 12 + (date.month - 1) + amount
  const year = Math.floor(total / 12)
  const month = total - year * 12 + 1
  const day = Math.min(date.day, daysInMonth(year, month))
  return { year, month, day }
}

export function isDateInBounds(
  date: PXCalendarDate,
  min?: PXCalendarDate | null,
  max?: PXCalendarDate | null,
): boolean {
  if (min && compareCalendarDates(date, min) < 0) return false
  if (max && compareCalendarDates(date, max) > 0) return false
  return true
}

export function buildMonthGrid(
  options: PXCalendarGridOptions,
): PXCalendarDay[] {
  const weekStartsOn = options.weekStartsOn ?? 1
  const firstOfMonth: PXCalendarDate = {
    year: options.year,
    month: options.month,
    day: 1,
  }
  const firstWeekday = createUtcDate(options.year, options.month, 1).getUTCDay()
  const leading = (firstWeekday - weekStartsOn + 7) % 7
  const startDate = addDays(firstOfMonth, -leading)

  const todayIso = options.today ? formatIsoDate(options.today) : null
  const selectedSet = new Set<string>()
  if (options.selected) {
    const list = Array.isArray(options.selected)
      ? options.selected
      : [options.selected]
    for (const d of list) selectedSet.add(formatIsoDate(d))
  }

  let rangeStart: PXCalendarDate | null = null
  let rangeEnd: PXCalendarDate | null = null
  if (options.range) {
    if (compareCalendarDates(options.range.start, options.range.end) <= 0) {
      rangeStart = options.range.start
      rangeEnd = options.range.end
    } else {
      rangeStart = options.range.end
      rangeEnd = options.range.start
    }
  }

  const cells: PXCalendarDay[] = []
  for (let i = 0; i < 42; i += 1) {
    const date = addDays(startDate, i)
    const iso = formatIsoDate(date)
    const inBounds = isDateInBounds(date, options.min, options.max)
    cells.push({
      date,
      iso,
      inCurrentMonth:
        date.year === options.year && date.month === options.month,
      isToday: todayIso === iso,
      isDisabled: !inBounds || Boolean(options.isDateDisabled?.(date)),
      isSelected: selectedSet.has(iso),
      isInRange: Boolean(
        rangeStart &&
        rangeEnd &&
        compareCalendarDates(date, rangeStart) >= 0 &&
        compareCalendarDates(date, rangeEnd) <= 0,
      ),
    })
  }
  return cells
}
