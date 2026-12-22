// @vitest-environment node
import { describe, expect, it } from 'vitest'
import {
  addDays,
  addMonths,
  buildMonthGrid,
  compareCalendarDates,
  daysInMonth,
  formatIsoDate,
  isDateInBounds,
  isLeapYear,
  isValidCalendarDate,
  parseIsoDate,
} from '../src/utils/calendarEngine'

describe('calendarEngine date helpers', () => {
  it('computes leap years, month lengths, strict ISO parsing, and UTC arithmetic', () => {
    expect(isLeapYear(2024)).toBe(true)
    expect(isLeapYear(2026)).toBe(false)
    expect(isLeapYear(1900)).toBe(false)
    expect(isLeapYear(2000)).toBe(true)

    expect(daysInMonth(2024, 2)).toBe(29)
    expect(daysInMonth(2026, 2)).toBe(28)
    expect(daysInMonth(2026, 4)).toBe(30)
    expect(daysInMonth(2026, 13)).toBe(0)

    expect(parseIsoDate('2026-02-29')).toBeNull()
    expect(parseIsoDate('2024-02-29')).toEqual({
      year: 2024,
      month: 2,
      day: 29,
    })
    expect(parseIsoDate('2026-2-5')).toBeNull()
    expect(parseIsoDate('not-a-date')).toBeNull()
    expect(formatIsoDate({ year: 2026, month: 3, day: 7 })).toBe('2026-03-07')
    expect(isValidCalendarDate({ year: 2026, month: 2, day: 29 })).toBe(false)

    // Clamping day to target month length
    expect(addMonths({ year: 2026, month: 1, day: 31 }, 1)).toEqual({
      year: 2026,
      month: 2,
      day: 28,
    })
    expect(addMonths({ year: 2024, month: 1, day: 31 }, 1)).toEqual({
      year: 2024,
      month: 2,
      day: 29,
    })
    expect(addMonths({ year: 2026, month: 1, day: 15 }, -1)).toEqual({
      year: 2025,
      month: 12,
      day: 15,
    })

    expect(addDays({ year: 2026, month: 12, day: 31 }, 1)).toEqual({
      year: 2027,
      month: 1,
      day: 1,
    })
    expect(
      compareCalendarDates(
        { year: 2026, month: 5, day: 1 },
        { year: 2026, month: 5, day: 2 },
      ),
    ).toBe(-1)
    expect(
      isDateInBounds(
        { year: 2026, month: 5, day: 10 },
        { year: 2026, month: 5, day: 5 },
        { year: 2026, month: 5, day: 15 },
      ),
    ).toBe(true)
    expect(
      isDateInBounds(
        { year: 2026, month: 5, day: 4 },
        { year: 2026, month: 5, day: 5 },
        null,
      ),
    ).toBe(false)
  })

  it('builds a 42-cell (6x7) UTC month grid honoring weekStartsOn, bounds, selection, and range', () => {
    // 2026-12-01 is a Tuesday (UTC day 2)
    const monGrid = buildMonthGrid({
      year: 2026,
      month: 12,
      weekStartsOn: 1,
      today: { year: 2026, month: 12, day: 22 },
      min: { year: 2026, month: 12, day: 5 },
      max: { year: 2026, month: 12, day: 25 },
      selected: { year: 2026, month: 12, day: 10 },
      range: {
        start: { year: 2026, month: 12, day: 15 },
        end: { year: 2026, month: 12, day: 12 }, // reversed input normalized
      },
      isDateDisabled: (d) => d.day === 20 && d.month === 12,
    })

    expect(monGrid).toHaveLength(42)
    expect(monGrid[0]?.iso).toBe('2026-11-30')
    expect(monGrid[0]?.inCurrentMonth).toBe(false)
    expect(monGrid[1]?.iso).toBe('2026-12-01')
    expect(monGrid[1]?.inCurrentMonth).toBe(true)
    expect(monGrid[1]?.isDisabled).toBe(true) // before min

    const dec10 = monGrid.find((d) => d.iso === '2026-12-10')!
    expect(dec10.isSelected).toBe(true)
    const dec13 = monGrid.find((d) => d.iso === '2026-12-13')!
    expect(dec13.isInRange).toBe(true)
    const dec20 = monGrid.find((d) => d.iso === '2026-12-20')!
    expect(dec20.isDisabled).toBe(true)
    const dec22 = monGrid.find((d) => d.iso === '2026-12-22')!
    expect(dec22.isToday).toBe(true)

    const sunGrid = buildMonthGrid({
      year: 2026,
      month: 12,
      weekStartsOn: 0,
    })
    expect(sunGrid).toHaveLength(42)
    expect(sunGrid[0]?.iso).toBe('2026-11-29')
  })

  it('preserves years 0..99 in addDays and buildMonthGrid without Date.UTC 1900 offset', () => {
    expect(parseIsoDate('0050-01-01')).toEqual({ year: 50, month: 1, day: 1 })
    expect(addDays({ year: 50, month: 1, day: 1 }, 1)).toEqual({
      year: 50,
      month: 1,
      day: 2,
    })
    expect(addDays({ year: 0, month: 1, day: 1 }, 0)).toEqual({
      year: 0,
      month: 1,
      day: 1,
    })

    const grid = buildMonthGrid({ year: 50, month: 1, weekStartsOn: 1 })
    expect(grid).toHaveLength(42)
    expect(grid.filter((d) => d.inCurrentMonth)).toHaveLength(31)
    expect(grid.find((d) => d.iso === '0050-01-01')?.inCurrentMonth).toBe(true)
  })
})
