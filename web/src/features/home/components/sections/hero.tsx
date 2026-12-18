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
import { ArrowRight, BookOpen } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { useStatus } from '@/hooks/use-status'

import type { PapercutSceneId } from '../papercut/papercut-scenes'
import { PapercutShowcase } from '../papercut/papercut-showcase'

interface HeroProps {
  className?: string
  isAuthenticated?: boolean
}

function SceneBackdrop(props: { scene: PapercutSceneId }) {
  return (
    <div
      aria-hidden='true'
      className='pointer-events-none absolute inset-0 overflow-hidden'
    >
      <svg
        viewBox='0 0 1440 900'
        preserveAspectRatio='xMaxYMid slice'
        className='absolute inset-0 size-full'
        fill='none'
      >
        <g
          className='transition-opacity duration-300'
          opacity={props.scene === 'chat' ? 1 : 0}
        >
          <g fill='var(--pc-tomato)' opacity='0.32'>
            <path
              d='M1060 176H1244C1268 176 1268 144 1240 144C1230 118 1186 120 1176 148C1160 126 1124 132 1114 154C1080 150 1062 172 1060 176Z'
              transform='translate(24 12)'
            />
            <path
              d='M1196 300H1388C1416 300 1414 264 1382 264C1374 236 1326 238 1314 268C1292 244 1252 252 1242 278C1216 272 1198 294 1196 300Z'
              transform='translate(12 26)'
            />
            <path
              d='M20 864H214C238 864 236 828 206 828C196 802 152 806 142 832C124 814 92 820 82 842C50 838 24 858 20 864Z'
              opacity='0.7'
            />
          </g>
          <g
            stroke='var(--pc-tomato)'
            strokeWidth='3'
            opacity='0.34'
            strokeLinejoin='miter'
          >
            <path d='M1370 8V78H1440M1402 8V46H1440M1370 42H1402' />
          </g>
        </g>

        <g
          className='transition-opacity duration-300'
          opacity={props.scene === 'create' ? 1 : 0}
        >
          <g stroke='var(--pc-tomato)' strokeLinejoin='miter' opacity='0.34'>
            <path
              d='M1450 216C1418 188 1378 166 1336 150C1296 136 1256 130 1220 134C1194 137 1172 144 1156 154'
              strokeWidth='10'
            />
            <path d='M1350 154C1342 142 1334 132 1322 124' strokeWidth='6' />
            <path d='M1418 190C1432 224 1438 256 1432 292' strokeWidth='6' />
          </g>
          <g fill='var(--pc-tomato)' opacity='0.34'>
            <circle cx='1372' cy='170' r='12' />
            <circle cx='1298' cy='150' r='10' />
            <circle cx='1384' cy='252' r='10' />
            <circle cx='1336' cy='206' r='8' />
          </g>
          <g
            fill='var(--pc-mustard)'
            stroke='var(--pc-ink)'
            strokeWidth='2'
            opacity='0.45'
            transform='translate(1280 180) rotate(12)'
          >
            <path d='M0 0C-40-45-78-27-52 6C-35 27-13 22 0 0Z' />
            <path d='M4 2C45-42 80-20 50 10C32 28 12 22 4 2Z' />
            <path d='M0 0C20 16 17 50-4 59C-23 44-23 20 0 0Z' />
          </g>
        </g>

        <g
          className='transition-opacity duration-300'
          opacity={props.scene === 'code' ? 1 : 0}
        >
          <g stroke='var(--pc-sea)' strokeWidth='3' opacity='0.24' fill='none'>
            <path d='M0 70H1440M0 140H1440M0 210H1440M0 280H1440M0 350H1440M0 420H1440M0 490H1440M0 560H1440M0 630H1440M0 700H1440M0 770H1440M0 840H1440' />
            <path d='M90 0V900M180 0V900M270 0V900M360 0V900M450 0V900M540 0V900M630 0V900M720 0V900M810 0V900M900 0V900M990 0V900M1080 0V900M1170 0V900M1260 0V900M1350 0V900' />
          </g>
          <path
            d='M1040 844H1440V892H1040ZM1072 826H1408V870H1072Z'
            fill='none'
            stroke='var(--pc-sea)'
            strokeWidth='4'
            opacity='0.28'
          />
        </g>
      </svg>
    </div>
  )
}

export function Hero(props: HeroProps) {
  const { t } = useTranslation()
  const { status } = useStatus()
  const [activeScene, setActiveScene] = useState<PapercutSceneId>('chat')
  const docsUrl =
    (status?.docs_link as string | undefined) || 'https://docs.newapi.pro'
  const docsExternal = docsUrl.startsWith('http')

  useEffect(() => {
    document.body.dataset.scene = activeScene
    return () => {
      delete document.body.dataset.scene
    }
  }, [activeScene])

  const docsButton = docsExternal ? (
    <Button
      variant='ghost'
      className='h-11 gap-2 px-3 text-[13px] text-[var(--pc-ink)] hover:bg-[var(--pc-paper-deep)]'
      render={<a href={docsUrl} target='_blank' rel='noopener noreferrer' />}
    >
      <BookOpen className='size-4' />
      {t('Docs')}
    </Button>
  ) : (
    <Button
      variant='ghost'
      className='h-11 gap-2 px-3 text-[13px] text-[var(--pc-ink)] hover:bg-[var(--pc-paper-deep)]'
      render={<Link to={docsUrl} />}
    >
      <BookOpen className='size-4' />
      {t('Docs')}
    </Button>
  )

  return (
    <section
      data-scene={activeScene}
      className='relative isolate min-h-[100svh] overflow-hidden bg-[var(--pc-page-bg)] transition-colors duration-300'
    >
      <SceneBackdrop scene={activeScene} />

      <div className='relative z-10 mx-auto grid min-h-[100svh] w-full max-w-[1500px] items-start gap-7 px-4 pt-20 pb-8 min-[901px]:grid-cols-[minmax(0,1fr)_minmax(380px,500px)] min-[901px]:gap-10 min-[901px]:px-12 min-[901px]:pt-[96px] min-[901px]:pb-6 sm:px-8 sm:pt-24 xl:px-16'>
        <div className='flex min-w-0 flex-col items-start min-[901px]:pt-10 min-[901px]:pr-4'>
          <div className='inline-flex min-h-9 items-center gap-2 border-2 border-[var(--pc-ink)] bg-[var(--pc-control-bg)] px-3 font-mono text-[10px] font-bold tracking-[0.12em] text-[var(--pc-ink)] uppercase shadow-[2px_3px_0_rgba(23,37,33,0.22)] transition-colors duration-300'>
            <span className='inline-block size-1.5 bg-[var(--pc-tomato)]' />
            {t('One key. 40+ upstreams.')}
          </div>

          <h1 className='pc-display mt-4 text-[clamp(2.85rem,6.6vw,5.4rem)] text-[var(--pc-ink)]'>
            <span className='block'>{t('Many models')}</span>
            <span className='relative mt-1 inline-block pr-6'>
              <span
                aria-hidden='true'
                className='absolute inset-0 translate-x-[2px] translate-y-[3px] bg-[var(--pc-ink)]'
                style={{
                  clipPath:
                    'polygon(0 0, 100% 0, calc(100% - 20px) 100%, 0 100%)',
                }}
              />
              <span
                className='relative block bg-[var(--pc-tomato)] px-3 pb-1 text-[var(--pc-paper-light)]'
                style={{
                  clipPath:
                    'polygon(0 0, 100% 0, calc(100% - 20px) 100%, 0 100%)',
                }}
              >
                {t('One entry')}
              </span>
            </span>
          </h1>

          <p className='mt-5 max-w-[38rem] text-[15px] leading-7 text-[var(--pc-ink-soft)] sm:text-base'>
            <strong className='font-bold text-[var(--pc-ink)]'>
              {t('One key. 40+ upstreams.')}
            </strong>{' '}
            {t('Calls, billing, and usage in one place.')}
          </p>

          <ul
            aria-label={t('Core Features')}
            className='mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[13px] font-bold text-[var(--pc-ink)]'
          >
            {[
              t('Load Balancing'),
              t('Rate Limiting'),
              t('Transparent Billing'),
            ].map((item) => (
              <li key={item} className='flex items-center gap-2'>
                <span className='inline-block size-1.5 rotate-45 bg-[var(--pc-tomato)]' />
                {item}
              </li>
            ))}
          </ul>

          <div className='mt-7 flex flex-wrap items-center gap-2.5 sm:gap-3'>
            <Button
              className='h-12 gap-3 border-2 border-[var(--pc-ink)] bg-[var(--pc-tomato)] px-4 text-sm text-[var(--pc-paper-light)] hover:bg-[var(--pc-tomato-bright)]'
              render={
                <Link to={props.isAuthenticated ? '/dashboard' : '/sign-up'} />
              }
            >
              {props.isAuthenticated ? t('Go to Dashboard') : t('Get Started')}
              <span
                aria-hidden='true'
                className='grid size-7 place-items-center rounded-full bg-[var(--pc-paper-light)] text-[var(--pc-tomato)]'
              >
                <ArrowRight className='size-4' />
              </span>
            </Button>
            <Button
              variant='outline'
              className='h-12 border-2 border-[var(--pc-ink)] bg-[var(--pc-control-bg)] px-5 text-sm text-[var(--pc-ink)] transition-colors duration-300 hover:bg-[var(--pc-control-bg-hover)]'
              render={<Link to='/pricing' />}
            >
              {t('View Pricing')}
            </Button>
            {docsButton}
          </div>
        </div>

        <div className='flex min-w-0 justify-center min-[901px]:justify-end'>
          <PapercutShowcase
            activeScene={activeScene}
            onActiveSceneChange={setActiveScene}
          />
        </div>
      </div>
    </section>
  )
}
