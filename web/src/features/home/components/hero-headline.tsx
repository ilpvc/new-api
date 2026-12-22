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

import '@/styles/home-headline.css'

export function HeroHeadline() {
  const { t } = useTranslation()

  return (
    <h1
      id='home-hero-title'
      className='home-hero-title text-[clamp(2.75rem,5.5vw,5.5rem)] leading-[1.04] font-semibold tracking-[-0.055em] text-balance'
    >
      <span>{t('One API')}.</span>{' '}
      <span className='sr-only'>{t('Unlimited AI')}.</span>
      <span
        className='home-headline-rotator home-hero-gradient-text'
        aria-hidden='true'
      >
        <span>{t('Unlimited AI')}.</span>
        <span>{t('More possibilities')}.</span>
        <span>{t('One connection')}.</span>
      </span>
    </h1>
  )
}
