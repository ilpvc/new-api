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
import { ArrowRight, BarChart3, Globe, Layers3 } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import { HeroEcosystem } from '../hero-ecosystem'
import { HeroGatewayDiagram } from '../hero-gateway-diagram'
import { HeroHeadline } from '../hero-headline'

interface HeroProps {
  className?: string
  isAuthenticated?: boolean
}

const HERO_TRUST_ITEMS = [
  { icon: Globe, label: 'Global Routing', description: 'Models & Routing' },
  {
    icon: Layers3,
    label: 'Unified Management',
    description: 'Manage models and channels in one place',
  },
  {
    icon: BarChart3,
    label: 'Real-Time Analytics',
    description: 'Monitor balance, usage, and request volume',
  },
] as const

export function Hero(props: HeroProps) {
  const { t } = useTranslation()

  return (
    <main className={cn('home-tidal-hero home-gateway-hero', props.className)}>
      <svg
        className='home-pigment'
        viewBox='0 0 1440 800'
        preserveAspectRatio='xMidYMid slice'
        aria-hidden='true'
        focusable='false'
      >
        <defs>
          <filter
            id='home-pigment-grain'
            x='-30%'
            y='-80%'
            width='160%'
            height='260%'
          >
            <feTurbulence
              type='fractalNoise'
              baseFrequency='.018 .09'
              numOctaves='3'
              seed='9'
              result='noise'
            />
            <feDisplacementMap in='SourceGraphic' in2='noise' scale='90' />
          </filter>
        </defs>
        <g filter='url(#home-pigment-grain)' opacity='.55'>
          <path
            fill='#dc999b'
            d='M-100 180 C120 255 310 270 520 332 L760 390 535 455 C315 460 120 505 -100 590Z'
          />
          <path
            fill='#96c6ae'
            d='M1540 160 C1320 230 1130 276 920 337 L680 400 910 462 C1125 475 1325 525 1540 575Z'
          />
        </g>
      </svg>
      <div className='pc-public-shell relative flex min-h-svh flex-col pt-[var(--app-header-height,4.5rem)]'>
        <div className='grid flex-1 items-center gap-10 py-12 lg:grid-cols-2 lg:gap-12 lg:py-16'>
          <div className='min-w-0'>
            <p className='home-hero-eyebrow mb-5 text-xs font-semibold tracking-[0.14em] uppercase'>
              {t('Unified model gateway')}
            </p>
            <HeroHeadline />
            <p className='home-hero-copy mt-6 max-w-xl text-base leading-7 text-pretty sm:text-lg'>
              {t(
                'Route, manage and scale the best AI models with simple APIs and complete control.'
              )}
            </p>
            <div className='mt-8 flex flex-wrap gap-3'>
              <Button
                size='lg'
                className='home-hero-primary-action h-11 px-6 font-semibold'
                render={<Link to='/dashboard' />}
              >
                {t('Dashboard')}
                <ArrowRight className='size-4' aria-hidden='true' />
              </Button>
              <Button
                variant='outline'
                size='lg'
                className='home-hero-secondary-action h-11 px-6'
                render={<Link to='/pricing' />}
              >
                {t('Model Square')}
              </Button>
            </div>
            <div className='home-api-example mt-8 inline-flex max-w-full items-center gap-3 border px-4 py-3 font-mono text-xs sm:text-sm'>
              <span>POST</span>
              <code className='min-w-0 break-all'>/v1/chat/completions</code>
            </div>
          </div>
          <div className='flex min-w-0 justify-center'>
            <HeroGatewayDiagram />
          </div>
        </div>
        <HeroEcosystem />
        <ul
          aria-label={t('Platform capabilities')}
          className='home-hero-trust grid gap-6 border-t border-current/15 py-7 text-sm sm:grid-cols-3 sm:gap-8 sm:py-9'
        >
          {HERO_TRUST_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <li key={item.label} className='flex items-start gap-3'>
                <Icon
                  className='home-hero-trust-icon size-5 shrink-0'
                  strokeWidth={1.7}
                  aria-hidden='true'
                />
                <div>
                  <p className='home-capability-title font-semibold'>
                    {t(item.label)}
                  </p>
                  <p className='mt-1 text-xs leading-5'>
                    {t(item.description)}
                  </p>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </main>
  )
}
