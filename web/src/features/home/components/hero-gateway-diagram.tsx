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

import { useSystemConfig } from '@/hooks/use-system-config'
import { DEFAULT_LOGO } from '@/lib/constants'
import { getLobeIcon } from '@/lib/lobe-icon'
import { cn } from '@/lib/utils'

const MODEL_PROVIDERS = [
  { icon: 'Claude.Color', labelKey: 'Claude' },
  { icon: 'OpenAI', labelKey: 'GPT' },
  { icon: 'Gemini.Color', labelKey: 'Gemini' },
] as const

const CLIENT_APPLICATIONS = [
  { icon: 'ClaudeCode.Color', label: 'Claude Code' },
  { icon: 'Codex.Color', label: 'Codex' },
  { icon: 'Cursor', label: 'Cursor' },
  { icon: 'Antigravity.Color', label: 'Antigravity' },
] as const

interface IntegrationNodeProps {
  icon: string
  label: string
  align: 'left' | 'right'
}

function IntegrationNode(props: IntegrationNodeProps) {
  return (
    <div
      className={cn(
        'border-border bg-card inline-flex min-w-0 items-center gap-1.5 border px-2.5 py-2 text-left sm:gap-2 sm:px-3 sm:py-3',
        props.align === 'left' ? 'md:justify-self-start' : 'md:justify-self-end'
      )}
    >
      <span
        aria-hidden='true'
        className='flex size-5 shrink-0 items-center justify-center md:size-6'
      >
        {getLobeIcon(props.icon, 22)}
      </span>
      <span className='text-foreground truncate text-[11px] font-medium sm:text-xs md:text-sm'>
        {props.label}
      </span>
    </div>
  )
}

export function HeroGatewayDiagram() {
  const { t } = useTranslation()
  const { logo, systemName, loading } = useSystemConfig()

  return (
    <div
      role='group'
      aria-label={t('Models & Routing')}
      className='relative w-full max-w-[600px]'
    >
      <svg
        aria-hidden='true'
        viewBox='0 0 1100 360'
        preserveAspectRatio='none'
        className='pointer-events-none absolute inset-0 hidden h-full w-full [mask-image:linear-gradient(to_right,black_calc(50%-54px),transparent_calc(50%-54px),transparent_calc(50%+54px),black_calc(50%+54px))] md:block'
      >
        {[
          'M 170 60 C 310 60 330 180 450 180',
          'M 170 180 C 290 180 350 180 450 180',
          'M 170 300 C 310 300 330 180 450 180',
          'M 650 180 C 770 180 790 48 930 48',
          'M 650 180 C 770 180 790 136 930 136',
          'M 650 180 C 770 180 790 224 930 224',
          'M 650 180 C 770 180 790 312 930 312',
        ].map((path) => (
          <g key={path}>
            <path
              d={path}
              fill='none'
              stroke='var(--primary)'
              strokeOpacity='0.42'
              strokeWidth='1.5'
              vectorEffect='non-scaling-stroke'
            />
            <path
              className='home-gateway-flow'
              d={path}
              pathLength='100'
              fill='none'
              stroke='var(--primary)'
              strokeWidth='2.5'
              strokeLinecap='round'
              vectorEffect='non-scaling-stroke'
            />
          </g>
        ))}
      </svg>

      <div className='relative grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_100px_minmax(0,1fr)] md:gap-3'>
        <div className='grid grid-cols-3 gap-2 sm:gap-3 md:grid-cols-1 md:gap-5'>
          {MODEL_PROVIDERS.map((provider) => (
            <IntegrationNode
              key={provider.labelKey}
              icon={provider.icon}
              label={t(provider.labelKey)}
              align='left'
            />
          ))}
        </div>

        <div className='relative flex items-center justify-center'>
          <div className='relative flex size-[88px] items-center justify-center'>
            {loading ? (
              <span className='bg-muted size-9 md:size-12' />
            ) : (
              <img
                src={logo}
                alt={systemName}
                className={cn(
                  'size-full object-contain',
                  logo === DEFAULT_LOGO && 'dark:invert'
                )}
              />
            )}
          </div>
          <span className='text-foreground absolute top-full mt-2.5 text-xs font-medium whitespace-nowrap md:text-sm'>
            {t('One API')}
          </span>
        </div>

        <div className='grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-1 md:gap-4'>
          {CLIENT_APPLICATIONS.map((client) => (
            <IntegrationNode
              key={client.label}
              icon={client.icon}
              label={client.label}
              align='right'
            />
          ))}
        </div>
      </div>
    </div>
  )
}
