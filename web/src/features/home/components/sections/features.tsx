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
import {
  Code,
  DollarSign,
  Gauge,
  Globe,
  HeartHandshake,
  Shield,
  Users,
  Zap,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { AnimateInView } from '@/components/animate-in-view'

interface FeaturesProps {
  className?: string
}

const FEATURE_TONE_CLASSES = {
  tomato: 'bg-[var(--pc-tomato)] text-[var(--pc-paper-light)]',
  sea: 'bg-[var(--pc-sea)] text-[var(--pc-paper-light)]',
  mustard: 'bg-[var(--pc-mustard)] text-[var(--pc-ink)]',
} as const

export function Features(_props: FeaturesProps) {
  const { t } = useTranslation()

  const features = [
    {
      id: 'fast',
      num: '01',
      title: t('Lightning Fast'),
      description: t(
        'Optimized network architecture ensures millisecond response times'
      ),
      icon: Zap,
      tone: 'tomato',
      visual: (
        <div className='grid grid-cols-3 gap-1.5'>
          {['OpenAI', 'Claude', 'Gemini', 'DeepSeek', 'Qwen', 'Llama'].map(
            (model) => (
              <span
                key={model}
                className='border border-[var(--pc-ink)] bg-[var(--pc-paper)] px-2 py-1 text-center font-mono text-[10px] font-bold'
              >
                {model}
              </span>
            )
          )}
        </div>
      ),
    },
    {
      id: 'secure',
      num: '02',
      title: t('Secure & Reliable'),
      description: t(
        'Enterprise-grade security with comprehensive permission management'
      ),
      icon: Shield,
      tone: 'sea',
      visual: (
        <div className='flex items-center gap-2'>
          {[t('Guardrails'), t('Observability')].map((item) => (
            <span
              key={item}
              className='border border-[var(--pc-ink)] bg-[var(--pc-paper)] px-2 py-1 text-[10px] font-bold'
            >
              {item}
            </span>
          ))}
        </div>
      ),
    },
    {
      id: 'global',
      num: '03',
      title: t('Global Coverage'),
      description: t('Multi-region deployment for stable global access'),
      icon: Globe,
      tone: 'mustard',
      visual: (
        <div className='space-y-2'>
          {[t('Load Balancing'), t('Rate Limiting'), t('Cost Tracking')].map(
            (step) => (
              <div key={step} className='flex items-center gap-2'>
                <span className='size-2 rotate-45 bg-[var(--pc-tomato)]' />
                <span className='text-[11px] font-semibold'>{step}</span>
                <span className='h-px flex-1 bg-[var(--pc-ink)] opacity-40' />
              </div>
            )
          )}
        </div>
      ),
    },
    {
      id: 'developer',
      num: '04',
      title: t('Developer Friendly'),
      description: t(
        'Compatible API routes for common AI application workflows'
      ),
      icon: Code,
      tone: 'tomato',
      visual: (
        <div className='flex flex-wrap items-center gap-2'>
          {['API', 'SDK', 'CLI', 'Docs'].map((label) => (
            <span
              key={label}
              className='flex size-9 items-center justify-center border-2 border-[var(--pc-ink)] bg-[var(--pc-paper-deep)] font-mono text-[9px] font-black'
            >
              {label}
            </span>
          ))}
          <span className='ml-1 text-xs font-semibold text-[var(--pc-ink-soft)]'>
            {t('Multi-protocol Compatible')}
          </span>
        </div>
      ),
    },
  ]

  const additionalFeatures = [
    {
      icon: Gauge,
      title: t('High Performance'),
      description: t(
        'Support for high concurrency with automatic load balancing'
      ),
    },
    {
      icon: DollarSign,
      title: t('Transparent Billing'),
      description: t('Pay-as-you-go with real-time usage monitoring'),
    },
    {
      icon: Users,
      title: t('Team Collaboration'),
      description: t(
        'Multi-user management with flexible permission allocation'
      ),
    },
    {
      icon: HeartHandshake,
      title: t('Open Source'),
      description: t('Community driven, self-hosted, and extensible'),
    },
  ]

  return (
    <section className='relative z-10 bg-[var(--pc-paper)] px-4 py-16 sm:px-6 md:py-24'>
      <div className='mx-auto max-w-[1280px]'>
        <AnimateInView className='mb-10 flex flex-col gap-3 md:mb-14 md:flex-row md:items-end md:justify-between'>
          <div>
            <p className='pc-kicker mb-3 text-[var(--pc-tomato)]'>
              {t('Core Features')}
            </p>
            <h2 className='pc-display max-w-xl text-3xl text-[var(--pc-ink)] sm:text-4xl md:text-5xl'>
              {t('Built for developers,')}
              <br />
              {t('designed for scale')}
            </h2>
          </div>
          <span className='pc-kicker hidden text-[var(--pc-ink-soft)] md:block'>
            {t('One key. 40+ upstreams.')}
          </span>
        </AnimateInView>

        <div className='grid gap-4 md:grid-cols-2'>
          {features.map((feature, index) => {
            const Icon = feature.icon
            const accentClass =
              FEATURE_TONE_CLASSES[
                feature.tone as keyof typeof FEATURE_TONE_CLASSES
              ]

            return (
              <AnimateInView
                key={feature.id}
                delay={index * 80}
                animation='scale-in'
                className='pc-panel pc-lift flex min-h-[210px] flex-col gap-4 p-5 md:p-6'
              >
                <div className='flex items-start justify-between gap-4'>
                  <div className='flex items-center gap-3'>
                    <span
                      className={`flex size-10 items-center justify-center border-2 border-[var(--pc-ink)] ${accentClass}`}
                    >
                      <Icon className='size-5' strokeWidth={1.8} />
                    </span>
                    <h3 className='text-base font-black text-[var(--pc-ink)]'>
                      {feature.title}
                    </h3>
                  </div>
                  <span className='pc-kicker text-[var(--pc-ink-soft)]'>
                    {feature.num}
                  </span>
                </div>
                <p className='text-sm leading-6 text-[var(--pc-ink-soft)]'>
                  {feature.description}
                </p>
                <div className='mt-auto border-t-2 border-dashed border-[var(--pc-ink)]/30 pt-3'>
                  {feature.visual}
                </div>
              </AnimateInView>
            )
          })}
        </div>

        <div className='mt-4 grid gap-4 border-2 border-[var(--pc-ink)] bg-[var(--pc-paper-deep)] p-4 shadow-[2px_3px_0_rgba(23,37,33,0.22)] sm:grid-cols-2 lg:grid-cols-4'>
          {additionalFeatures.map((feature) => {
            const Icon = feature.icon
            return (
              <div
                key={feature.title}
                className='flex gap-3 border-[var(--pc-ink)]/25 p-2 lg:border-l-2 lg:first:border-l-0'
              >
                <span className='flex size-9 shrink-0 items-center justify-center border-2 border-[var(--pc-ink)] bg-[var(--pc-paper-light)]'>
                  <Icon className='size-4' strokeWidth={1.8} />
                </span>
                <div>
                  <h3 className='text-sm font-black text-[var(--pc-ink)]'>
                    {feature.title}
                  </h3>
                  <p className='mt-1 text-xs leading-5 text-[var(--pc-ink-soft)]'>
                    {feature.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
