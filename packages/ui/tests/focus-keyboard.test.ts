import { expect, it, vi } from 'vitest'
import {
  createTypeahead,
  isActivationKey,
  isEscapeKey,
  matchTypeahead,
  resolveNavigationIndex,
} from '../src/focus/keyboardNavigation'

it('handles horizontal navigation in LTR and RTL with looping', () => {
  expect(
    resolveNavigationIndex('ArrowRight', {
      currentIndex: 0,
      count: 3,
      orientation: 'horizontal',
      dir: 'ltr',
      loop: true,
    }),
  ).toBe(1)
  expect(
    resolveNavigationIndex('ArrowRight', {
      currentIndex: 2,
      count: 3,
      orientation: 'horizontal',
      dir: 'ltr',
      loop: true,
    }),
  ).toBe(0)
  expect(
    resolveNavigationIndex('ArrowLeft', {
      currentIndex: 0,
      count: 3,
      orientation: 'horizontal',
      dir: 'ltr',
      loop: false,
    }),
  ).toBe(0)
  // In RTL, ArrowLeft advances forward and ArrowRight goes backward.
  expect(
    resolveNavigationIndex('ArrowLeft', {
      currentIndex: 0,
      count: 3,
      orientation: 'horizontal',
      dir: 'rtl',
    }),
  ).toBe(1)
  expect(
    resolveNavigationIndex('ArrowRight', {
      currentIndex: 0,
      count: 3,
      orientation: 'horizontal',
      dir: 'rtl',
      loop: true,
    }),
  ).toBe(2)
  // Vertical keys are ignored in horizontal orientation.
  expect(
    resolveNavigationIndex('ArrowDown', {
      currentIndex: 0,
      count: 3,
      orientation: 'horizontal',
    }),
  ).toBeNull()
})

it('handles vertical, both, Home, End, PageUp, PageDown, and empty lists', () => {
  expect(
    resolveNavigationIndex('ArrowDown', {
      currentIndex: 1,
      count: 4,
      orientation: 'vertical',
    }),
  ).toBe(2)
  expect(
    resolveNavigationIndex('ArrowUp', {
      currentIndex: 0,
      count: 4,
      orientation: 'vertical',
      loop: true,
    }),
  ).toBe(3)
  expect(
    resolveNavigationIndex('ArrowLeft', {
      currentIndex: 1,
      count: 4,
      orientation: 'vertical',
    }),
  ).toBeNull()
  expect(
    resolveNavigationIndex('ArrowRight', {
      currentIndex: 0,
      count: 4,
      orientation: 'both',
    }),
  ).toBe(1)
  expect(
    resolveNavigationIndex('ArrowDown', {
      currentIndex: 1,
      count: 4,
      orientation: 'both',
    }),
  ).toBe(2)
  expect(resolveNavigationIndex('Home', { currentIndex: 3, count: 5 })).toBe(0)
  expect(resolveNavigationIndex('End', { currentIndex: 0, count: 5 })).toBe(4)
  expect(
    resolveNavigationIndex('PageDown', {
      currentIndex: 2,
      count: 20,
      pageSize: 5,
    }),
  ).toBe(7)
  expect(
    resolveNavigationIndex('PageUp', {
      currentIndex: 2,
      count: 20,
      pageSize: 5,
    }),
  ).toBe(0)
  expect(
    resolveNavigationIndex('ArrowDown', { currentIndex: 0, count: 0 }),
  ).toBeNull()
})

it('matches typeahead case-insensitively and cycles repeated single characters', () => {
  const labels = ['Alpha', 'Apricot', 'Banana', 'Cherry']
  expect(matchTypeahead(labels, 'ba', 0)).toBe(2)
  expect(matchTypeahead(labels, 'a', 0)).toBe(1)
  expect(matchTypeahead(labels, 'aa', 1)).toBe(0)
  expect(matchTypeahead(labels, 'zz', 0)).toBe(-1)
  expect(matchTypeahead(labels, '   ', 0)).toBe(-1)
})

it('createTypeahead accumulates keys, ignores modifiers, and resets after timeout', () => {
  vi.useFakeTimers()
  try {
    const typeahead = createTypeahead({ timeoutMs: 300 })
    const labels = ['Alpha', 'Apricot', 'Beta']
    expect(typeahead.match({ key: 'k', ctrlKey: true }, labels, 0)).toBe(-1)
    expect(typeahead.match({ key: 'a', metaKey: true }, labels, 0)).toBe(-1)
    expect(typeahead.match({ key: 'b', altKey: true }, labels, 0)).toBe(-1)
    expect(typeahead.match({ key: 'a' }, labels, 0)).toBe(1)
    expect(typeahead.match({ key: 'a' }, labels, 1)).toBe(0)
    vi.advanceTimersByTime(301)
    expect(typeahead.match({ key: 'b' }, labels, 0)).toBe(2)
    expect(typeahead.getQuery()).toBe('b')
    typeahead.reset()
    expect(typeahead.getQuery()).toBe('')
  } finally {
    vi.useRealTimers()
  }
})

it('identifies activation and escape keys', () => {
  expect(isActivationKey('Enter')).toBe(true)
  expect(isActivationKey(' ')).toBe(true)
  expect(isActivationKey('Space')).toBe(false)
  expect(isEscapeKey('Escape')).toBe(true)
  expect(isEscapeKey('Enter')).toBe(false)
})

it('handles large negative startIndex in matchTypeahead, mid-query spaces, and RTL non-loop ArrowRight', () => {
  expect(matchTypeahead(['Alpha', 'Apricot', 'Banana'], 'aa', -10)).toBe(0)
  expect(
    resolveNavigationIndex('ArrowRight', {
      currentIndex: 0,
      count: 3,
      orientation: 'horizontal',
      dir: 'rtl',
      loop: false,
    }),
  ).toBe(0)

  const ta = createTypeahead({ timeoutMs: 500 })
  const cities = ['New Orleans', 'New York', 'Newark']
  expect(ta.match({ key: ' ' }, cities, 0)).toBe(-1)
  expect(ta.match({ key: 'N' }, cities, 0)).toBe(1)
  expect(ta.match({ key: 'e' }, cities, 0)).toBe(0)
  expect(ta.match({ key: 'w' }, cities, 0)).toBe(0)
  expect(ta.match({ key: ' ' }, cities, 0)).toBe(0)
  expect(ta.match({ key: 'Y' }, cities, 0)).toBe(1)
  ta.reset()
})
