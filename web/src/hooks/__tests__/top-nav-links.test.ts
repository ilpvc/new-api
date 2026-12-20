import { renderHook } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'

import { useTopNavLinks } from '../use-top-nav-links'

vi.mock('@/hooks/use-status', () => ({
  useStatus: () => ({ status: { docs_link: 'https://example.com/docs' } }),
}))
vi.mock('@/stores/auth-store', () => ({
  useAuthStore: () => ({ auth: { user: null } }),
}))

describe('top navigation', () => {
  test('shows the three design navigation destinations when modules are enabled', () => {
    const { result } = renderHook(() => useTopNavLinks())
    expect(result.current.map((link) => link.href)).toEqual([
      '/',
      '/dashboard',
      '/pricing',
    ])
  })
})
