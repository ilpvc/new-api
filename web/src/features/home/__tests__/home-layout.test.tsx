import { render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'

import { Home } from '..'

vi.mock('@/components/layout', () => ({
  PublicLayout: (props: { children: React.ReactNode }) => (
    <div>{props.children}</div>
  ),
}))
vi.mock('@/context/theme-provider', () => ({
  useTheme: () => ({ resolvedTheme: 'light' }),
}))
vi.mock('@/stores/auth-store', () => ({
  useAuthStore: () => ({ auth: { user: null } }),
}))
vi.mock('../hooks', () => ({
  useHomePageContent: () => ({ content: '', isLoaded: true, isUrl: false }),
}))
vi.mock('../components', () => ({
  Hero: () => <main>Hero</main>,
  Stats: () => <div>Stats</div>,
  Features: () => <div>Features</div>,
  HowItWorks: () => <div>How it works</div>,
  CTA: () => <div>CTA</div>,
}))
vi.mock('@/components/layout/components/footer', () => ({
  Footer: () => <footer>Footer</footer>,
}))

describe('default home layout', () => {
  test('shows only the hero in the single-screen home page', () => {
    render(<Home />)
    expect(screen.getByRole('main')).toHaveTextContent('Hero')
    expect(screen.queryByText('Stats')).not.toBeInTheDocument()
    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument()
  })
})
