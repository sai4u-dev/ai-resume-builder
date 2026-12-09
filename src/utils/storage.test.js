import { describe, it, expect, beforeEach } from 'vitest'
import {
  getStorageItem,
  setStorageItem,
  removeStorageItem,
  getStorageJSON,
  setStorageJSON,
} from './storage'

describe('storage utils', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('returns fallback when key is missing', () => {
    expect(getStorageItem('missing', 'fallback')).toBe('fallback')
  })

  it('sets and gets a string value', () => {
    setStorageItem('name', 'Alex')
    expect(getStorageItem('name')).toBe('Alex')
  })

  it('removes a value', () => {
    setStorageItem('name', 'Alex')
    removeStorageItem('name')
    expect(getStorageItem('name')).toBeNull()
  })

  it('stores and reads JSON safely', () => {
    setStorageJSON('resume', { name: 'Alex', score: 90 })
    expect(getStorageJSON('resume')).toEqual({ name: 'Alex', score: 90 })
  })

  it('returns fallback for invalid JSON', () => {
    localStorage.setItem('bad', '{not-json')
    expect(getStorageJSON('bad', { ok: true })).toEqual({ ok: true })
  })
})
