import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { SidebarProvider } from '@/components/ui/sidebar'
import { STATUS_QUERY_KEY } from '@/lib/status-query'

import { AppHeader } from '../app-header'
import { PublicHeader } from '../public-header'

beforeEach(() => localStorage.setItem('welcome-announcement-accepted', 'true'))
afterEach(() => {
  localStorage.clear()
  vi.useRealTimers()
})

vi.mock('@tanstack/react-router', () => ({
  Link: (props: { to: string; children?: React.ReactNode }) => (
    <a href={props.to}>{props.children}</a>
  ),
  useNavigate: () => vi.fn(),
  useRouterState: () => ({ location: { pathname: '/' } }),
}))

vi.mock('@/hooks/use-system-config', () => ({
  useSystemConfig: () => ({
    systemName: 'New API',
    logo: '/logo.png',
    loading: false,
    logoLoaded: true,
  }),
}))

vi.mock('@/hooks/use-top-nav-links', () => ({
  useTopNavLinks: () => [],
}))

vi.mock('@/features/system-update/system-update-action', () => ({
  SystemUpdateAction: () => <span>Version display</span>,
}))

function renderPublicHeader(
  props: Partial<React.ComponentProps<typeof PublicHeader>> = {}
) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  client.setQueryData(['notice'], { success: true, data: '' })
  client.setQueryData(STATUS_QUERY_KEY, {
    announcements_enabled: true,
    announcements: [],
  })

  return render(
    <QueryClientProvider client={client}>
      <PublicHeader
        showThemeSwitch={false}
        showLanguageSwitcher={false}
        showAuthButtons={false}
        {...props}
      />
    </QueryClientProvider>
  )
}

describe('PublicHeader notifications', () => {
  test('automatically opens until the visitor confirms the notice', () => {
    localStorage.clear()
    vi.useFakeTimers()
    const view = renderPublicHeader()
    expect(screen.getByRole('note')).toHaveTextContent('Usage notice')
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    view.unmount()
    const reopened = renderPublicHeader()
    expect(screen.getByRole('note')).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(1000))
    act(() => vi.advanceTimersByTime(1000))
    act(() => vi.advanceTimersByTime(1000))
    fireEvent.click(screen.getByRole('button', { name: 'Agree' }))
    reopened.unmount()
    renderPublicHeader()
    expect(screen.queryByRole('note')).not.toBeInTheDocument()
  })

  test('shows a compact unframed site logo in the home link', () => {
    renderPublicHeader()

    const logo = screen.getByRole('img', { name: 'logo' })
    expect(logo).toHaveAttribute('src', '/logo.png')
    expect(logo.parentElement).toHaveClass('size-8', 'sm:size-9')
    expect(logo.parentElement).not.toHaveClass('border', 'p-1.5')
  })

  test('uses the full viewport width and console header spacing', () => {
    renderPublicHeader()

    const header = screen.getByRole('banner')
    expect(header).not.toHaveTextContent('Version display')
    expect(header.firstElementChild).toHaveClass(
      'w-full',
      'px-2.5',
      'sm:px-4',
      'h-[var(--app-header-height,4.5rem)]'
    )
    expect(header.firstElementChild).not.toHaveClass('pc-public-shell')
  })

  test('uses the shared page background on the homepage with sign-in and get-started actions', () => {
    renderPublicHeader({ showAuthButtons: true })

    expect(screen.getByRole('banner')).toHaveAttribute(
      'data-surface',
      'homepage'
    )
    expect(screen.getByRole('banner')).toHaveClass('bg-background')
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
      'href',
      '/sign-in'
    )
    expect(screen.getByRole('link', { name: 'Get Started' })).toHaveAttribute(
      'href',
      '/sign-up'
    )
  })

  test('places desktop navigation with the actions at the right of the header', () => {
    renderPublicHeader({
      navLinks: [{ title: 'Pricing', href: '/pricing' }],
    })

    const desktopNavigation = screen.getAllByRole('navigation', {
      name: 'Home',
    })[0]
    expect(desktopNavigation.parentElement).toHaveClass('justify-self-end')
    expect(desktopNavigation.parentElement?.parentElement).toHaveClass(
      'grid-cols-[minmax(0,1fr)_auto]'
    )
  })

  test('mounts one notification trigger when switching between desktop and mobile navigation', async () => {
    const user = userEvent.setup()
    renderPublicHeader()

    expect(
      screen.getAllByRole('button', { name: 'Notifications' })
    ).toHaveLength(1)

    await user.click(
      screen.getByRole('button', { name: 'Toggle navigation menu' })
    )

    expect(
      screen.getAllByRole('button', { name: 'Notifications' })
    ).toHaveLength(1)
  })

  test('opens the notification popover from the mobile header', async () => {
    const user = userEvent.setup()
    renderPublicHeader()

    await user.click(
      screen.getByRole('button', { name: 'Toggle navigation menu' })
    )
    await user.click(screen.getByRole('button', { name: 'Notifications' }))

    expect(await screen.findByRole('note')).toHaveTextContent('Usage notice')
  })
})

describe('AppHeader notifications', () => {
  test('shows a compact unframed site logo in the console header', () => {
    const client = new QueryClient()
    client.setQueryData(STATUS_QUERY_KEY, {})

    render(
      <QueryClientProvider client={client}>
        <SidebarProvider>
          <AppHeader
            showTopNav={false}
            showSearch={false}
            showConfigDrawer={false}
            showProfileDropdown={false}
          />
        </SidebarProvider>
      </QueryClientProvider>
    )

    const logo = screen.getByRole('img', { name: 'Logo' })
    expect(logo).toHaveClass('size-8', 'sm:size-9')
    expect(logo.parentElement).not.toHaveClass('border', 'p-1.5')
  })

  test('opens the notification popover from the console header', async () => {
    const user = userEvent.setup()
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })
    client.setQueryData(['notice'], { success: true, data: '' })
    client.setQueryData(STATUS_QUERY_KEY, {
      announcements_enabled: true,
      announcements: [],
    })

    render(
      <QueryClientProvider client={client}>
        <SidebarProvider>
          <AppHeader
            showTopNav={false}
            showSearch={false}
            showConfigDrawer={false}
            showProfileDropdown={false}
          />
        </SidebarProvider>
      </QueryClientProvider>
    )

    expect(screen.getByRole('banner')).not.toHaveTextContent('Version display')
    await user.click(screen.getByRole('button', { name: 'Notifications' }))

    expect(await screen.findByRole('note')).toHaveTextContent('Usage notice')
  })
})
