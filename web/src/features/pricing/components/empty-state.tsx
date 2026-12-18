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
import { Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'

export interface EmptyStateProps {
  searchQuery?: string
  hasActiveFilters: boolean
  onClearFilters: () => void
}

export function EmptyState(props: EmptyStateProps) {
  const { t } = useTranslation()
  const hasSearch = Boolean(props.searchQuery?.trim())

  return (
    <div className='border-border bg-card flex min-h-[360px] flex-col items-center justify-center border-2 border-dashed px-6 py-12 text-center shadow-[var(--pc-hard-shadow)]'>
      <div className='relative mb-5 size-20' aria-hidden='true'>
        <div className='border-border bg-primary absolute inset-2 border-2 shadow-[var(--pc-hard-shadow)]' />
        <div className='border-border bg-background absolute inset-0 flex items-center justify-center border-2'>
          <Search className='text-primary size-9' />
        </div>
      </div>

      <h3 className='pc-display text-foreground mb-2 text-2xl'>
        {t('No models found')}
      </h3>

      <p className='text-muted-foreground mb-6 max-w-sm text-sm leading-relaxed'>
        {hasSearch
          ? t(
              'No results for "{{query}}". Try adjusting your search or filters.',
              { query: props.searchQuery }
            )
          : t('No models match your current filters.')}
      </p>

      {(props.hasActiveFilters || hasSearch) && (
        <Button variant='outline' size='sm' onClick={props.onClearFilters}>
          {t('Clear all filters')}
        </Button>
      )}
    </div>
  )
}
