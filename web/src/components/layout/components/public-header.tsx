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
import { Link, useNavigate, useRouterState } from '@tanstack/react-router'
import { KeyRound, Menu, X } from 'lucide-react'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { Dialog } from '@/components/dialog'
import { LanguageSwitcher } from '@/components/language-switcher'
import { NotificationPopover } from '@/components/notification-popover'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { ThemeSwitch } from '@/components/theme-switch'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { SystemUpdateAction } from '@/features/system-update/system-update-action'
import { useNotifications } from '@/hooks/use-notifications'
import { useSystemConfig } from '@/hooks/use-system-config'
import { useTopNavLinks } from '@/hooks/use-top-nav-links'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth-store'

import { defaultTopNavLinks } from '../config/top-nav.config'
import type { TopNavLink } from '../types'
import { HeaderLogo } from './header-logo'

const AUTH_PROMPT_SECONDS = 5

type AuthPromptTarget = {
  title: string
  href: string
}

export interface PublicHeaderProps {
  navLinks?: TopNavLink[]
  mobileLinks?: TopNavLink[]
  navContent?: React.ReactNode
  showThemeSwitch?: boolean
  showLanguageSwitcher?: boolean
  logo?: React.ReactNode
  siteName?: string
  homeUrl?: string
  leftContent?: React.ReactNode
  rightContent?: React.ReactNode
  showNavigation?: boolean
  showAuthButtons?: boolean
  showNotifications?: boolean
  className?: string
}

function isCurrentLink(pathname: string, href: string) {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function PublicHeader(props: PublicHeaderProps) {
  const {
    navLinks = defaultTopNavLinks,
    showThemeSwitch = true,
    showLanguageSwitcher = true,
    logo: customLogo,
    siteName: customSiteName,
    homeUrl = '/',
    showAuthButtons = true,
    showNotifications = true,
  } = props

  const { t } = useTranslation()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [authPromptTarget, setAuthPromptTarget] =
    useState<AuthPromptTarget | null>(null)
  const [authPromptSecondsLeft, setAuthPromptSecondsLeft] =
    useState(AUTH_PROMPT_SECONDS)
  const { auth } = useAuthStore()
  const {
    systemName,
    logo: systemLogo,
    loading,
    logoLoaded,
  } = useSystemConfig()
  const dynamicLinks = useTopNavLinks()
  const notifications = useNotifications()
  const routerState = useRouterState()
  const pathname = routerState.location.pathname

  const user = auth.user
  const isAuthenticated = !!user
  const isHomePage = pathname === '/'
  const displaySiteName = customSiteName || systemName
  const links = dynamicLinks.length > 0 ? dynamicLinks : navLinks
  const compactLinks = links.slice(0, 3)

  let logoContent: ReactNode = (
    <HeaderLogo
      src={systemLogo}
      loading={loading}
      logoLoaded={logoLoaded}
      className='size-full object-contain'
    />
  )
  if (customLogo) logoContent = customLogo
  if (loading) logoContent = <Skeleton className='size-full rounded-none' />

  let authContent: ReactNode
  if (isHomePage) {
    authContent = (
      <div className='flex items-center gap-1 sm:gap-2'>
        <Button
          variant='ghost'
          className='text-muted-foreground hover:bg-muted hover:text-foreground h-9 gap-2 rounded-none px-3 text-xs sm:px-4 sm:text-sm'
          render={<Link to='/sign-in' />}
        >
          <KeyRound className='size-4 sm:hidden' aria-hidden='true' />
          <span className='max-[520px]:sr-only'>{t('Sign in')}</span>
        </Button>
        <Button
          className='border-primary bg-primary text-primary-foreground hover:bg-primary/90 h-9 rounded-none border px-3 text-xs sm:px-4 sm:text-sm'
          render={<Link to='/sign-up' />}
        >
          <span className='max-[430px]:sr-only'>{t('Get Started')}</span>
        </Button>
      </div>
    )
  } else {
    authContent = (
      <Button
        className='border-primary bg-primary text-primary-foreground h-9 gap-2 rounded-none border px-3 text-xs sm:px-4 sm:text-sm'
        render={<Link to='/sign-in' />}
      >
        <KeyRound className='size-4' aria-hidden='true' />
        <span className='max-[430px]:sr-only'>{t('Sign in')}</span>
      </Button>
    )
  }
  if (isAuthenticated) authContent = <ProfileDropdown />
  if (loading) {
    authContent = <Skeleton className='h-9 w-20 rounded-none' />
  }

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileOpen])

  useEffect(() => {
    if (!authPromptTarget) return

    const intervalId = window.setInterval(() => {
      setAuthPromptSecondsLeft((seconds) => Math.max(seconds - 1, 0))
    }, 1000)

    const timeoutId = window.setTimeout(() => {
      const redirect = authPromptTarget.href
      setAuthPromptTarget(null)
      navigate({ to: '/sign-in', search: { redirect } })
    }, AUTH_PROMPT_SECONDS * 1000)

    return () => {
      window.clearInterval(intervalId)
      window.clearTimeout(timeoutId)
    }
  }, [authPromptTarget, navigate])

  const closeAuthPrompt = useCallback(() => {
    setAuthPromptTarget(null)
    setAuthPromptSecondsLeft(AUTH_PROMPT_SECONDS)
  }, [])

  const navigateToSignIn = useCallback(() => {
    const redirect = authPromptTarget?.href || '/'
    setAuthPromptTarget(null)
    navigate({ to: '/sign-in', search: { redirect } })
  }, [authPromptTarget?.href, navigate])

  const handleNavLinkClick = useCallback(
    (
      event: React.MouseEvent<HTMLAnchorElement>,
      link: TopNavLink,
      closeMobile = false
    ) => {
      if (link.disabled) {
        event.preventDefault()
        return
      }

      if (link.requiresAuth) {
        event.preventDefault()
        if (closeMobile) setMobileOpen(false)
        setAuthPromptSecondsLeft(AUTH_PROMPT_SECONDS)
        setAuthPromptTarget({
          title: t(link.title),
          href: link.href,
        })
        return
      }

      if (closeMobile) setMobileOpen(false)
    },
    [t]
  )

  const renderLink = (
    link: TopNavLink,
    mode: 'desktop' | 'mobile' | 'overlay',
    index = 0
  ) => {
    const active = isCurrentLink(pathname, link.href)
    const overlayClass =
      'min-h-12 w-full justify-start border-b border-[var(--border)] px-4 text-left text-base'
    const stateClass = active
      ? 'bg-[var(--muted)] text-foreground'
      : 'text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-foreground'

    const commonClass = cn(
      'inline-flex items-center justify-center rounded-none font-medium whitespace-nowrap transition-colors',
      mode === 'overlay'
        ? overlayClass
        : 'min-h-10 px-2.5 text-[12px] sm:px-3 sm:text-[13px]',
      stateClass,
      mode === 'mobile' &&
        index === 2 &&
        'max-[430px]:pointer-events-none max-[430px]:hidden',
      link.disabled && 'pointer-events-none opacity-45'
    )

    if (link.external) {
      return (
        <a
          key={`${link.title}:${link.href}`}
          href={link.href}
          title={t(link.title)}
          target='_blank'
          rel='noopener noreferrer'
          aria-disabled={link.disabled}
          tabIndex={link.disabled ? -1 : undefined}
          onClick={(event) =>
            handleNavLinkClick(event, link, mode === 'overlay')
          }
          className={commonClass}
        >
          {t(link.title)}
        </a>
      )
    }

    return (
      <Link
        key={`${link.title}:${link.href}`}
        to={link.href}
        title={t(link.title)}
        disabled={link.disabled}
        onClick={(event) => handleNavLinkClick(event, link, mode === 'overlay')}
        className={commonClass}
      >
        {t(link.title)}
      </Link>
    )
  }

  return (
    <>
      <header
        data-surface={isHomePage ? 'homepage' : 'default'}
        className={cn(
          'border-border bg-background text-foreground fixed inset-x-0 top-0 z-50 border-b',
          props.className
        )}
      >
        <div
          className={cn(
            'grid h-[var(--app-header-height,4.5rem)] w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-2.5 sm:px-4',
            links.length > 0 &&
              'md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]'
          )}
        >
          <div className='flex min-w-0 items-center gap-1.5 sm:gap-2'>
            <Link
              to={homeUrl}
              aria-label={t('Go to home')}
              className='group inline-flex min-h-10 min-w-0 items-center gap-2 sm:gap-2.5'
            >
              <span
                className={cn(
                  'border-border bg-card flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-none border p-1.5 sm:size-10'
                )}
              >
                {logoContent}
              </span>
              <span className='text-foreground max-w-[5.5rem] truncate text-[13px] leading-none font-semibold sm:max-w-[14rem] sm:text-sm'>
                {loading ? (
                  <Skeleton className='h-4 w-20 rounded-none' />
                ) : (
                  displaySiteName
                )}
              </span>
            </Link>
            {!isHomePage && (
              <span className='hidden sm:inline-flex'>
                <SystemUpdateAction presentation='version' />
              </span>
            )}
          </div>

          {links.length > 0 && (
            <nav
              aria-label={t('Home')}
              className='hidden items-center justify-center gap-1 md:flex'
            >
              {links.map((link, index) => renderLink(link, 'desktop', index))}
            </nav>
          )}

          <div className='flex shrink-0 items-center gap-1.5 justify-self-end sm:gap-2'>
            {compactLinks.length > 0 && (
              <nav
                aria-label={t('Home')}
                className='flex items-center gap-0.5 md:hidden'
              >
                {compactLinks.map((link, index) =>
                  renderLink(link, 'mobile', index)
                )}
              </nav>
            )}

            {(showLanguageSwitcher || showThemeSwitch || showNotifications) && (
              <div className='hidden items-center gap-0.5 lg:flex'>
                {showLanguageSwitcher && <LanguageSwitcher />}
                {showThemeSwitch && <ThemeSwitch />}
                {showNotifications && !mobileOpen && (
                  <NotificationPopover
                    open={notifications.popoverOpen}
                    onOpenChange={notifications.setPopoverOpen}
                    unreadCount={notifications.unreadCount}
                    activeTab={notifications.activeTab}
                    onTabChange={notifications.setActiveTab}
                    notice={notifications.notice}
                    announcements={notifications.announcements}
                    loading={notifications.loading}
                  />
                )}
              </div>
            )}

            {showAuthButtons && authContent}

            <button
              type='button'
              aria-label={t('Toggle navigation menu')}
              aria-expanded={mobileOpen}
              aria-controls='public-mobile-navigation'
              onClick={() => setMobileOpen((open) => !open)}
              className='border-border bg-card text-foreground hover:bg-muted grid size-10 place-items-center rounded-none border transition-colors md:hidden'
            >
              {mobileOpen ? (
                <X className='size-5' aria-hidden='true' />
              ) : (
                <Menu className='size-5' aria-hidden='true' />
              )}
            </button>
          </div>
        </div>
      </header>

      <div
        id='public-mobile-navigation'
        inert={!mobileOpen}
        aria-hidden={!mobileOpen}
        className={cn(
          'border-border bg-background text-foreground fixed inset-0 z-40 flex flex-col border-t pt-[var(--app-header-height,4.5rem)] transition-[opacity,visibility] duration-300 md:hidden',
          mobileOpen
            ? 'visible opacity-100'
            : 'invisible pointer-events-none opacity-0'
        )}
      >
        <div className='flex min-h-0 flex-1 flex-col overflow-y-auto'>
          {links.length > 0 && (
            <nav aria-label={t('Home')} className='px-4 py-4'>
              <div className='border-border bg-card overflow-hidden rounded-none border'>
                {links.map((link, index) => renderLink(link, 'overlay', index))}
              </div>
            </nav>
          )}

          <div className='border-border mt-auto flex flex-wrap items-center gap-2 border-t px-4 py-4'>
            {showLanguageSwitcher && <LanguageSwitcher />}
            {showThemeSwitch && <ThemeSwitch />}
            {showNotifications && mobileOpen && (
              <NotificationPopover
                open={notifications.popoverOpen}
                onOpenChange={notifications.setPopoverOpen}
                unreadCount={notifications.unreadCount}
                activeTab={notifications.activeTab}
                onTabChange={notifications.setActiveTab}
                notice={notifications.notice}
                announcements={notifications.announcements}
                loading={notifications.loading}
              />
            )}
          </div>
        </div>
      </div>

      <Dialog
        open={!!authPromptTarget}
        onOpenChange={(open) => {
          if (!open) closeAuthPrompt()
        }}
        title={t('Sign in required')}
        description={t('Please sign in to view {{module}}.', {
          module: authPromptTarget?.title || '',
        })}
        contentClassName='sm:max-w-md'
        contentHeight='auto'
        footer={
          <>
            <Button variant='outline' onClick={closeAuthPrompt}>
              {t('Cancel')}
            </Button>
            <Button onClick={navigateToSignIn}>{t('Sign in now')}</Button>
          </>
        }
      >
        <div className='text-foreground rounded-none border border-[var(--border)] bg-[var(--muted)] px-3 py-2 text-sm'>
          {t('Redirecting to sign in in {{seconds}} seconds.', {
            seconds: authPromptSecondsLeft,
          })}
        </div>
      </Dialog>
    </>
  )
}
