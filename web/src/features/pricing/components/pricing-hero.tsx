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
import { useTranslation } from 'react-i18next'

import { cn } from '@/lib/utils'

import { SearchBar } from './search-bar'

export interface PricingHeroProps {
  modelCount: number
  searchInput: string
  onSearchChange: (value: string) => void
  onClearSearch: () => void
}

function PaperCutRosette(props: { className?: string; mirrored?: boolean }) {
  return (
    <svg
      aria-hidden='true'
      viewBox='0 0 160 160'
      className={cn(props.className, props.mirrored && '-scale-x-100')}
    >
      <circle
        cx='80'
        cy='80'
        r='70'
        fill='none'
        stroke='currentColor'
        strokeWidth='2'
        strokeDasharray='5 5'
      />
      {Array.from({ length: 8 }, (_, index) => (
        <ellipse
          key={index}
          cx='80'
          cy='34'
          rx='14'
          ry='31'
          fill='currentColor'
          transform={`rotate(${index * 45} 80 80)`}
        />
      ))}
      <circle cx='80' cy='80' r='24' fill='var(--background)' />
      <circle
        cx='80'
        cy='80'
        r='18'
        fill='none'
        stroke='currentColor'
        strokeWidth='2'
      />
      {Array.from({ length: 8 }, (_, index) => (
        <circle
          key={index}
          cx='80'
          cy='18'
          r='3'
          fill='var(--background)'
          transform={`rotate(${index * 45 + 22.5} 80 80)`}
        />
      ))}
    </svg>
  )
}

export function PricingHero(props: PricingHeroProps) {
  const { t } = useTranslation()

  return (
    <header className='relative isolate mx-auto mb-6 max-w-5xl px-2 pt-2 text-center sm:mb-9 sm:pt-5'>
      <PaperCutRosette className='text-primary/20 pointer-events-none absolute top-0 left-0 hidden h-28 w-28 md:block lg:h-32 lg:w-32' />
      <PaperCutRosette
        mirrored
        className='text-secondary-foreground/15 pointer-events-none absolute top-8 right-0 hidden h-24 w-24 md:block lg:h-28 lg:w-28'
      />

      <div className='relative z-10 flex flex-col items-center'>
        <p className='pc-kicker border-border bg-background text-foreground border-2 px-3 py-1.5 shadow-[var(--pc-hard-shadow)]'>
          {t('Available Models')}
        </p>
        <h1 className='pc-display text-foreground mt-4 text-[clamp(2.8rem,6.5vw,5rem)]'>
          {t('Model Square')}
        </h1>
        <p className='text-muted-foreground mx-auto mt-4 max-w-2xl text-sm leading-relaxed sm:text-base'>
          {t(
            'Discover curated AI models, compare pricing and capabilities, and choose the right model for every scenario.'
          )}
        </p>
        <p className='border-border bg-card mt-4 inline-flex min-h-9 items-center border-2 px-3 font-mono text-xs font-semibold shadow-[var(--pc-hard-shadow)]'>
          {t('This site currently has {{count}} models enabled', {
            count: props.modelCount,
          })}
        </p>
        <SearchBar
          value={props.searchInput}
          onChange={props.onSearchChange}
          onClear={props.onClearSearch}
          placeholder={t('Search model name, provider, endpoint, or tag...')}
          className='mt-5 w-full max-w-2xl text-left'
        />
      </div>
    </header>
  )
}
