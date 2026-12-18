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
import { Settings, Zap, BarChart3 } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { AnimateInView } from '@/components/animate-in-view'

export function HowItWorks() {
  const { t } = useTranslation()

  const steps = [
    {
      num: '1',
      title: t('Configure'),
      desc: t(
        'Add your API keys, set up channels and configure access permissions'
      ),
      icon: <Settings className='size-6' strokeWidth={1.5} />,
    },
    {
      num: '2',
      title: t('Connect'),
      desc: t(
        'Connect through OpenAI, Claude, Gemini, and other compatible API routes'
      ),
      icon: <Zap className='size-6' strokeWidth={1.5} />,
    },
    {
      num: '3',
      title: t('Monitor'),
      desc: t('Track usage, costs and performance with real-time analytics'),
      icon: <BarChart3 className='size-6' strokeWidth={1.5} />,
    },
  ]

  return (
    <section className='relative z-10 border-t-2 border-[var(--pc-ink)] bg-[var(--pc-paper)] px-4 py-16 sm:px-6 md:py-24'>
      <div className='mx-auto max-w-[1280px]'>
        <AnimateInView className='mb-10 text-center md:mb-14'>
          <p className='pc-kicker mb-3 text-[var(--pc-tomato)]'>
            {t('How It Works')}
          </p>
          <h2 className='pc-display text-3xl text-[var(--pc-ink)] sm:text-4xl md:text-5xl'>
            {t('Three steps to get started')}
          </h2>
        </AnimateInView>

        <div className='grid gap-5 md:grid-cols-3 md:gap-7'>
          {steps.map((step, i) => (
            <AnimateInView
              key={step.num}
              delay={i * 150}
              animation='fade-up'
              className='pc-panel relative flex min-h-[210px] flex-col items-start p-5 md:p-6'
            >
              <div className='relative mb-5'>
                <div className='flex size-14 items-center justify-center border-2 border-[var(--pc-ink)] bg-[var(--pc-paper-deep)] text-[var(--pc-ink)]'>
                  {step.icon}
                </div>
                <div className='absolute -top-2 -right-2 flex size-6 items-center justify-center border border-[var(--pc-ink)] bg-[var(--pc-mustard)] font-mono text-xs font-black text-[var(--pc-ink)]'>
                  {step.num}
                </div>
              </div>
              <h3 className='mb-2 text-lg font-black tracking-tight text-[var(--pc-ink)]'>
                {step.title}
              </h3>
              <p className='max-w-[280px] text-sm leading-6 text-[var(--pc-ink-soft)]'>
                {step.desc}
              </p>
            </AnimateInView>
          ))}
        </div>
      </div>
    </section>
  )
}
