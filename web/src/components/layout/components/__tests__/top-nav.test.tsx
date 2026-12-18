import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { TopNav } from '../top-nav'

const links = [
  { title: 'Dashboard', href: '/dashboard' },
  { title: 'Pricing', href: '/pricing' },
  { title: 'Docs', href: 'https://docs.newapi.pro', external: true },
]

async function renderTopNav(pathname: string) {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => <TopNav links={links} />,
    }),
    history: createMemoryHistory({ initialEntries: [pathname] }),
  })
  await router.load()
  return render(<RouterProvider router={router} />)
}

afterEach(cleanup)

describe('TopNav', () => {
  it('marks the current internal route without marking external links', async () => {
    await renderTopNav('/pricing?group=default')

    expect(screen.getByRole('link', { name: 'Pricing' })).toHaveAttribute(
      'aria-current',
      'page'
    )
    expect(screen.getByRole('link', { name: 'Dashboard' })).not.toHaveAttribute(
      'aria-current'
    )
    expect(screen.getByRole('link', { name: 'Docs' })).not.toHaveAttribute(
      'aria-current'
    )
  })

  it('keeps parent navigation current on nested routes', async () => {
    await renderTopNav('/dashboard/models')

    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
      'aria-current',
      'page'
    )
  })
})
