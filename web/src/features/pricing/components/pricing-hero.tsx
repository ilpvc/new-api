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

import { SearchBar } from './search-bar'

export interface PricingHeroProps {
  modelCount: number
  searchInput: string
  onSearchChange: (value: string) => void
  onClearSearch: () => void
}

export function PricingHero(props: PricingHeroProps) {
  const { t } = useTranslation()

  return (
    <header className='mx-auto mb-8 max-w-6xl px-1 pt-1 sm:mb-10'>
      <div className='grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.92fr)] lg:items-end'>
        <div>
          <p className='text-muted-foreground inline-flex items-center gap-2 text-xs font-medium'>
            <span
              aria-hidden='true'
              className='bg-foreground/60 size-1.5 rounded-full'
            />
            {t('Available Models')}
          </p>
          <h1 className='text-foreground mt-3 text-[clamp(2.25rem,4.5vw,3.5rem)] leading-[1.08] font-semibold tracking-[-0.04em]'>
            {t('Model Square')}
          </h1>
        </div>

        <div className='flex flex-col gap-3 lg:pb-1'>
          <p className='text-muted-foreground max-w-2xl text-sm leading-6 sm:text-[15px]'>
            {t(
              'Discover curated AI models, compare pricing and capabilities, and choose the right model for every scenario.'
            )}
          </p>
          <p className='text-muted-foreground text-xs'>
            {t('This site currently has {{count}} models enabled', {
              count: props.modelCount,
            })}
          </p>
          <SearchBar
            value={props.searchInput}
            onChange={props.onSearchChange}
            onClear={props.onClearSearch}
            placeholder={t('Search model name, provider, endpoint, or tag...')}
            className='mt-1 w-full text-left'
          />
        </div>
      </div>
    </header>
  )
}
