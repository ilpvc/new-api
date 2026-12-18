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
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

import { Skeleton } from '@/components/ui/skeleton'
import { useSystemConfig } from '@/hooks/use-system-config'

import { AuthPapercutArt } from './components/auth-papercut-art'

type AuthLayoutProps = {
  children: React.ReactNode
}

export function AuthLayout({ children }: AuthLayoutProps) {
  const { t } = useTranslation()
  const { systemName, logo, loading } = useSystemConfig()

  return (
    <div className='bg-background text-foreground relative min-h-svh overflow-hidden'>
      <div
        aria-hidden='true'
        className='border-border pointer-events-none absolute top-0 right-0 h-[420px] w-[420px] translate-x-1/3 -translate-y-1/3 rounded-full border-2 opacity-[0.08]'
      />
      <div
        aria-hidden='true'
        className='border-border pointer-events-none absolute top-14 right-14 h-[290px] w-[290px] translate-x-1/3 -translate-y-1/3 rounded-full border-2 border-dashed opacity-[0.08]'
      />

      <header className='relative z-10 mx-auto flex h-[72px] w-full max-w-[1500px] items-center justify-between gap-4 px-4 sm:h-[78px] sm:px-8 lg:px-12'>
        <Link
          to='/'
          aria-label={t('Go to home')}
          className='group inline-flex min-h-11 min-w-0 items-center gap-3 rounded-sm transition-opacity hover:opacity-90'
        >
          <span className='pc-lift border-border flex size-10 shrink-0 items-center justify-center rounded-full border-2 bg-[var(--pc-paper-light)] shadow-[var(--pc-hard-shadow)] sm:size-11'>
            {loading ? (
              <Skeleton className='size-8 rounded-full' />
            ) : (
              <img
                src={logo}
                alt={t('Logo')}
                className='size-7 object-contain brightness-50 contrast-125 grayscale sm:size-8 dark:brightness-200'
              />
            )}
          </span>
          {loading ? (
            <Skeleton className='h-5 w-24' />
          ) : (
            <span className='pc-kicker text-foreground max-w-[48vw] truncate'>
              {systemName}
            </span>
          )}
        </Link>

        <span className='border-border bg-card text-muted-foreground pc-kicker hidden border-2 px-3 py-1.5 shadow-[var(--pc-hard-shadow)] sm:inline-flex'>
          {t('Security')}
        </span>
      </header>

      <main className='relative z-10 mx-auto grid w-full max-w-[1500px] gap-8 px-4 pb-8 sm:px-8 sm:pb-12 lg:min-h-[calc(100svh-78px)] lg:grid-cols-[minmax(0,1fr)_minmax(460px,0.88fr)] lg:items-center lg:gap-12 lg:px-12'>
        <aside className='pc-panel--deep border-border relative hidden min-h-[640px] overflow-hidden border-2 p-8 shadow-[var(--pc-hard-shadow)] lg:flex lg:flex-col lg:justify-between xl:p-10'>
          <div className='border-border absolute top-0 right-0 h-24 w-24 border-b-2 border-l-2 bg-[var(--pc-paper)]' />
          <div className='border-border absolute top-0 right-0 h-16 w-16 translate-x-8 -translate-y-8 rotate-45 border-2 bg-[var(--pc-tomato)]' />

          <div className='relative z-10 max-w-[600px]'>
            <p className='pc-kicker text-[var(--pc-tomato)]'>{t('Security')}</p>
            <p className='pc-display mt-5 text-[clamp(2.6rem,3.9vw,4rem)] text-[var(--pc-ink)]'>
              {t('Unified API Gateway for')}
              <span className='mt-2 block w-fit bg-[var(--pc-tomato)] px-3 pb-2 text-[var(--pc-paper-light)] [clip-path:polygon(0_0,100%_0,calc(100%-18px)_100%,0_100%)]'>
                {t('Vast Range of AI Models')}
              </span>
            </p>
            <p className='mt-5 max-w-[440px] text-[15px] leading-relaxed text-[var(--pc-ink-soft)]'>
              {t(
                'Access a vast selection of models via a standard, unified API protocol. Power AI applications, manage digital assets, and connect the Future.'
              )}
            </p>
          </div>

          <div className='relative z-10 mx-auto -my-2 w-full max-w-[320px] xl:max-w-[360px]'>
            <AuthPapercutArt />
          </div>

          <div className='relative z-10 flex items-center justify-between border-t-2 border-[var(--pc-ink)] pt-4'>
            <span className='pc-kicker text-[var(--pc-ink)]'>
              {t('One API')}
            </span>
            <span className='pc-kicker text-[var(--pc-tomato)]'>
              {t('Upstream')}
            </span>
          </div>
        </aside>

        <section className='flex min-w-0 items-center justify-center lg:py-6'>
          <div className='pc-panel relative w-full max-w-[560px] overflow-hidden p-4 sm:p-8'>
            <div className='border-border mb-6 flex items-center justify-between gap-4 border-b-2 pb-4'>
              <span className='pc-kicker text-primary'>
                {t('Authentication')}
              </span>
              <span className='text-muted-foreground flex items-center gap-2'>
                <span
                  aria-hidden='true'
                  className='border-border size-2.5 border-2 bg-[var(--pc-mustard)]'
                />
                <span className='pc-kicker text-[0.62rem]'>{t('Secured')}</span>
              </span>
            </div>

            <div className='[&_a:not([data-slot=button])]:text-primary [&_a:not([data-slot=button])]:font-bold [&_a:not([data-slot=button])]:underline-offset-4 [&_h2]:[font-family:var(--pc-display)] [&_h2]:text-[clamp(2rem,4vw,2.75rem)] [&_h2]:leading-none [&_h2]:font-black [&_h2]:tracking-[-0.055em] [&_p]:leading-relaxed [&>div]:space-y-6'>
              {children}
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
