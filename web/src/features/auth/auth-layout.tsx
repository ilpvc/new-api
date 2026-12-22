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
      <header className='relative z-10 mx-auto flex h-16 w-full max-w-[1344px] items-center justify-between gap-4 px-5 sm:h-[72px] sm:px-8 lg:px-12'>
        <Link
          to='/'
          aria-label={t('Go to home')}
          className='group inline-flex min-h-11 min-w-0 items-center gap-3 transition-opacity hover:opacity-90'
        >
          <span className='border-border bg-card flex size-9 shrink-0 items-center justify-center rounded-none border p-1.5 sm:size-10'>
            {loading ? (
              <Skeleton className='size-6 rounded-none' />
            ) : (
              <img
                src={logo}
                alt={t('Logo')}
                className='size-6 rounded-none object-contain sm:size-7'
              />
            )}
          </span>
          {loading ? (
            <Skeleton className='h-5 w-24' />
          ) : (
            <span className='text-foreground max-w-[48vw] truncate text-sm font-semibold'>
              {systemName}
            </span>
          )}
        </Link>

        <span className='text-muted-foreground hidden items-center gap-2 text-xs font-medium sm:inline-flex'>
          <span className='bg-primary size-1.5' aria-hidden='true' />
          {t('Security')}
        </span>
      </header>

      <main className='relative z-10 mx-auto grid w-full max-w-[1344px] gap-8 px-5 pb-10 sm:px-8 sm:pb-14 lg:min-h-[calc(100svh-72px)] lg:grid-cols-[minmax(0,1fr)_minmax(440px,0.86fr)] lg:items-center lg:gap-14 lg:px-12'>
        <aside className='border-border border-t-primary bg-muted relative hidden min-h-[600px] overflow-hidden rounded-none border border-t-2 p-8 lg:flex lg:flex-col lg:justify-between xl:p-10'>
          <div className='relative z-10 max-w-[600px]'>
            <p className='text-muted-foreground inline-flex items-center gap-2 text-xs font-medium'>
              <span className='bg-primary size-1.5' aria-hidden='true' />
              {t('Security')}
            </p>
            <p className='text-foreground mt-6 max-w-[560px] text-[clamp(2.15rem,3.6vw,3.25rem)] leading-[1.12] font-semibold tracking-[-0.04em]'>
              {t('Unified API Gateway for')}
              <span className='text-muted-foreground mt-1 block'>
                {t('Vast Range of AI Models')}
              </span>
            </p>
            <p className='text-muted-foreground mt-5 max-w-[440px] text-[15px] leading-7'>
              {t(
                'Access a vast selection of models via a standard, unified API protocol. Power AI applications, manage digital assets, and connect the Future.'
              )}
            </p>
          </div>

          <div className='relative z-10 mx-auto my-4 w-full max-w-[360px]'>
            <AuthPapercutArt />
          </div>

          <div className='text-muted-foreground border-border relative z-10 flex items-center justify-between border-t pt-4 text-xs font-medium'>
            <span className='text-foreground'>{t('One API')}</span>
            <span>{t('Upstream')}</span>
          </div>
        </aside>

        <section className='flex min-w-0 items-center justify-center lg:py-6'>
          <div className='bg-card border-border border-t-primary relative w-full max-w-[520px] overflow-hidden rounded-none border border-t-2 p-5 sm:p-8'>
            <div className='border-border mb-6 flex items-center justify-between gap-4 border-b pb-4'>
              <span className='text-muted-foreground text-xs font-medium'>
                {t('Authentication')}
              </span>
              <span className='text-muted-foreground flex items-center gap-2'>
                <span aria-hidden='true' className='bg-primary size-1.5' />
                <span className='text-xs font-medium'>{t('Secured')}</span>
              </span>
            </div>

            <div className='[&_a:not([data-slot=button])]:text-primary [&_a:not([data-slot=button])]:font-medium [&_a:not([data-slot=button])]:underline-offset-4 [&_h2]:text-[clamp(1.85rem,3.2vw,2.5rem)] [&_h2]:leading-[1.12] [&_h2]:font-semibold [&_h2]:tracking-[-0.04em] [&_p]:leading-relaxed [&>div]:space-y-6'>
              {children}
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
