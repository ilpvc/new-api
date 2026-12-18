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
import { ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { AnimateInView } from '@/components/animate-in-view'
import { Button } from '@/components/ui/button'

interface CTAProps {
  className?: string
  isAuthenticated?: boolean
}

export function CTA(props: CTAProps) {
  const { t } = useTranslation()

  if (props.isAuthenticated) {
    return null
  }

  return (
    <section className='relative z-10 border-t-2 border-[var(--pc-ink)] bg-[var(--pc-paper)] px-4 py-14 sm:px-6 md:py-20'>
      <div className='mx-auto max-w-[1280px]'>
        <AnimateInView
          className='relative overflow-hidden border-2 border-[var(--pc-ink)] bg-[var(--pc-tomato)] px-5 py-8 text-center text-[var(--pc-paper-light)] shadow-[5px_6px_0_rgba(23,37,33,0.22)] sm:px-10 sm:py-12'
          animation='scale-in'
        >
          <div
            aria-hidden='true'
            className='pointer-events-none absolute -top-16 -right-16 size-52 rounded-full border-[18px] border-[var(--pc-paper-light)] opacity-10'
          />
          <div
            aria-hidden='true'
            className='pointer-events-none absolute -bottom-16 -left-14 size-44 rotate-45 border-[18px] border-[var(--pc-paper-light)] opacity-10'
          />
          <div className='relative mx-auto max-w-3xl'>
            <p className='pc-kicker mb-4 text-[var(--pc-mustard)]'>
              {t('Ready to simplify')}
            </p>
            <h2 className='pc-display text-3xl sm:text-5xl'>
              {t('your AI integration?')}
            </h2>
            <p className='mx-auto mt-5 max-w-xl text-sm leading-7 text-[var(--pc-paper-light)]/90 md:text-base'>
              {t(
                'Deploy your own gateway and start routing requests through your configured upstream services.'
              )}
            </p>
            <div className='mt-7 flex flex-wrap items-center justify-center gap-3'>
              <Button
                className='group h-12 border-2 border-[var(--pc-ink)] bg-[var(--pc-mustard)] px-5 text-[var(--pc-ink)] hover:bg-[var(--pc-paper-light)]'
                render={<Link to='/sign-up' />}
              >
                {t('Get Started')}
                <ArrowRight className='ml-1 size-4 transition-transform duration-200 group-hover:translate-x-0.5' />
              </Button>
              <Button
                variant='outline'
                className='h-12 border-2 border-[var(--pc-paper-light)] bg-[var(--pc-tomato)] px-5 text-[var(--pc-paper-light)] hover:bg-[var(--pc-tomato-bright)] hover:text-[var(--pc-paper-light)]'
                render={<Link to='/pricing' />}
              >
                {t('View Pricing')}
              </Button>
            </div>
          </div>
        </AnimateInView>
      </div>
    </section>
  )
}
