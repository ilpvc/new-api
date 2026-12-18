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
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { AuthLayout } from '../auth-layout'

vi.mock('@tanstack/react-router', () => ({
  Link: (props: {
    to: string
    children: ReactNode
    'aria-label'?: string
    className?: string
  }) => (
    <a
      href={props.to}
      aria-label={props['aria-label']}
      className={props.className}
    >
      {props.children}
    </a>
  ),
}))

vi.mock('@/hooks/use-system-config', () => ({
  useSystemConfig: () => ({
    systemName: 'New API',
    logo: '/logo.png',
    loading: false,
  }),
}))

function renderAuthLayout() {
  return render(
    <AuthLayout>
      <div>
        <h2>Sign in</h2>
        <p>Enter your credentials.</p>
      </div>
    </AuthLayout>
  )
}

describe('AuthLayout', () => {
  it('provides one main landmark and a labelled home link', () => {
    renderAuthLayout()

    expect(screen.getAllByRole('main')).toHaveLength(1)
    expect(screen.getByRole('link', { name: 'Go to home' })).toHaveAttribute(
      'href',
      '/'
    )
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
  })

  it('keeps the decorative paper-cut artwork out of the accessibility tree', () => {
    const { container } = renderAuthLayout()

    expect(container.querySelector('aside svg')).toHaveAttribute(
      'aria-hidden',
      'true'
    )
  })
})
