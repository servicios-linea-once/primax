// @vitest-environment node
import { describe, expect, it } from 'vitest'
import {
  createMemoryStorage,
  createStorageEngine,
  getBrowserStorage,
  type PXStorageAdapter,
} from '../src/utils/storageEngine'

describe('createStorageEngine', () => {
  it('stores JSON values with prefix, handles TTL expiration, corrupt JSON, and prefix-scoped clear', () => {
    let now = 1000
    const backing = createMemoryStorage()
    backing.setItem('other:keep', '1')
    backing.setItem('app:corrupt', '{bad-json')

    const storage = createStorageEngine({
      adapter: backing,
      prefix: 'app:',
      now: () => now,
    })

    expect(storage.set('user', { name: 'Elena' })).toBe(true)
    expect(storage.get<{ name: string }>('user')).toEqual({ name: 'Elena' })
    expect(storage.has('user')).toBe(true)

    // Corrupt entry is evicted and returns fallback
    expect(storage.get('corrupt', 'fallback')).toBe('fallback')
    expect(backing.getItem('app:corrupt')).toBeNull()

    // TTL expiration
    expect(storage.set('token', 'abc', 500)).toBe(true)
    now = 1499
    expect(storage.get('token')).toBe('abc')
    now = 1500
    expect(storage.has('token')).toBe(false)
    expect(storage.get('token')).toBeUndefined()
    expect(backing.getItem('app:token')).toBeNull()

    // Keys and clear only affect keys with prefix
    expect(storage.keys()).toEqual(['user'])
    storage.clear()
    expect(storage.keys()).toEqual([])
    expect(backing.getItem('other:keep')).toBe('1')
  })

  it('handles QuotaExceededError / SecurityError gracefully and falls back to memory in Node', () => {
    const failing: PXStorageAdapter = {
      getItem: () => {
        throw new Error('SecurityError')
      },
      setItem: () => {
        throw new Error('QuotaExceededError')
      },
      removeItem: () => {
        throw new Error('SecurityError')
      },
    }
    const storage = createStorageEngine({ adapter: failing, prefix: 'x:' })
    expect(storage.set('k', 'v')).toBe(false)
    expect(storage.get('k', 'def')).toBe('def')
    expect(storage.has('k')).toBe(false)
    expect(() => storage.remove('k')).not.toThrow()
    expect(() => storage.clear()).not.toThrow()

    const fallback = getBrowserStorage('local')
    fallback.setItem('a', '1')
    expect(fallback.getItem('a')).toBe('1')
  })
})
