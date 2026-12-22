/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import { render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'

import { Hero } from '../components/sections/hero'

vi.mock('@tanstack/react-router', () => ({
  Link: (props: { to: string; children?: React.ReactNode }) => (
    <a href={props.to}>{props.children}</a>
  ),
}))

vi.mock('@/hooks/use-system-config', () => ({
  useSystemConfig: () => ({
    logo: '/logo.png',
    systemName: 'Gateway',
    loading: false,
  }),
}))

describe('homepage hero', () => {
  test('anonymous visitors see the final statement, CTAs and capability row', () => {
    render(<Hero />)

    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).toHaveAccessibleName('One API. Unlimited AI.')
    expect(heading.querySelector('.home-hero-gradient-text')).toHaveTextContent(
      'More possibilities.'
    )
    expect(
      screen.getByText(
        'Route, manage and scale the best AI models with simple APIs and complete control.'
      )
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
      'href',
      '/dashboard'
    )
    expect(screen.getByRole('link', { name: 'Model Square' })).toHaveAttribute(
      'href',
      '/pricing'
    )
    expect(screen.getByText('/v1/chat/completions')).toBeInTheDocument()

    const capabilities = screen.getByRole('list', {
      name: 'Platform capabilities',
    })
    expect(capabilities).toHaveTextContent('Global Routing')
    expect(capabilities).toHaveTextContent('Unified Management')
    expect(capabilities).toHaveTextContent('Real-Time Analytics')
  })

  test('visitors can identify the gateway and platform capabilities', () => {
    render(<Hero />)
    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(
      screen.getByRole('group', { name: 'Models & Routing' })
    ).toBeInTheDocument()
    expect(screen.getByText('Claude Code')).toBeInTheDocument()
    expect(screen.getByText('Gemini')).toBeInTheDocument()
  })

  test('shows the gateway logo at full size without a decorative frame', () => {
    render(<Hero />)
    const logo = screen.getByRole('img', { name: 'Gateway' })
    expect(logo).toHaveAttribute('src', '/logo.png')
    expect(logo).toHaveClass('size-full', 'object-contain')
    expect(logo).toHaveClass('dark:invert')
    expect(logo.parentElement).not.toHaveClass('border', 'p-2')
    expect(logo.parentElement?.parentElement).toHaveClass('items-center')
    expect(screen.getByText('One API')).toHaveClass('absolute', 'top-full')
  })

  test('visitors can identify the models and tools in the ecosystem', () => {
    render(<Hero />)

    expect(
      screen.getByRole('img', {
        name: /OpenAI, Claude, Gemini.*Claude Code.*Cursor/,
      })
    ).toBeInTheDocument()
  })

  test('authenticated visitors can reach the dashboard and model square', () => {
    render(<Hero isAuthenticated />)

    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
      'href',
      '/dashboard'
    )
    expect(screen.getByRole('link', { name: 'Model Square' })).toHaveAttribute(
      'href',
      '/pricing'
    )
  })
})
