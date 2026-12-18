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
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { cn } from '@/lib/utils'

import {
  CURL_QUICKSTART,
  PYTHON_QUICKSTART,
  type PapercutSceneId,
} from './papercut-scenes'

interface PapercutExhibitsProps {
  activeScene: PapercutSceneId
  dragging: boolean
}

const CHAMFER_TOP_RIGHT =
  'polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%)'
const CHAMFER_BOTTOM_LEFT =
  'polygon(0 0, 100% 0, 100% 100%, 18px 100%, 0 calc(100% - 18px))'
const CHAMFER_TAG = 'polygon(18px 0, 100% 0, 100% 100%, 0 100%, 0 18px)'

function PanelState(props: {
  active: boolean
  dragging: boolean
  children: React.ReactNode
}) {
  return (
    <div
      inert={!props.active}
      aria-hidden={!props.active}
      className={cn(
        'absolute inset-0 transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
        props.active && !props.dragging
          ? 'translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-2 opacity-0',
        props.dragging && props.active && 'opacity-0'
      )}
    >
      {props.children}
    </div>
  )
}

function ChatExhibit() {
  const { t } = useTranslation()

  return (
    <div className='flex h-full items-center justify-center px-2'>
      <div
        className='relative w-[min(80%,310px)] -rotate-[1.5deg]'
        style={{ filter: 'drop-shadow(2px 3px 0 rgba(23, 37, 33, 0.22))' }}
      >
        <div
          className='bg-[var(--pc-ink)] p-[2px]'
          style={{ clipPath: CHAMFER_TOP_RIGHT }}
        >
          <div
            className='bg-[var(--pc-paper-light)] px-4 py-3 text-[var(--pc-ink)]'
            style={{ clipPath: CHAMFER_TOP_RIGHT }}
          >
            <p className='pc-kicker mb-1 flex items-center gap-1.5 text-[10px] text-[var(--pc-tomato)]'>
              <span className='inline-block size-1.5 rotate-45 bg-[var(--pc-tomato)]' />
              USER · {t('Question')}
            </p>
            <p className='text-[13px] leading-5 font-semibold'>
              {t('Ask anything')}
            </p>
          </div>
        </div>

        <div
          className='relative -mt-2 ml-auto w-[92%] rotate-[1.1deg]'
          style={{ filter: 'drop-shadow(2px 3px 0 rgba(23, 37, 33, 0.22))' }}
        >
          <div
            className='bg-[var(--pc-ink)] p-[2px]'
            style={{ clipPath: CHAMFER_BOTTOM_LEFT }}
          >
            <div
              className='bg-[var(--pc-tomato)] px-4 py-3 text-[var(--pc-paper-light)]'
              style={{ clipPath: CHAMFER_BOTTOM_LEFT }}
            >
              <p className='pc-kicker mb-1 flex items-center justify-between gap-2 text-[10px]'>
                <span className='flex items-center gap-1.5'>
                  <span className='inline-block size-1.5 rotate-45 bg-[var(--pc-mustard)]' />
                  NEW API · {t('Streaming')}
                </span>
                <span className='border border-[var(--pc-paper-light)] px-1.5 py-0.5 text-[8px]'>
                  40+ {t('models')}
                </span>
              </p>
              <p className='line-clamp-2 text-[13px] leading-5'>
                {t(
                  'Access a vast selection of models via a standard, unified API protocol. Power AI applications, manage digital assets, and connect the Future.'
                )}
                <span
                  className='ml-1 inline-block h-3.5 w-2 translate-y-0.5 animate-pulse bg-[var(--pc-mustard)]'
                  aria-hidden='true'
                />
              </p>
              <div className='mt-2 flex items-center gap-1.5'>
                <span className='border border-[var(--pc-ink)] bg-[var(--pc-paper-light)] px-1.5 py-0.5 text-[9px] font-bold text-[var(--pc-ink)]'>
                  GPT-4o
                </span>
                <span className='border border-[var(--pc-paper-light)] px-1.5 py-0.5 text-[9px] font-bold'>
                  Claude
                </span>
                <span className='border border-[var(--pc-paper-light)] px-1.5 py-0.5 text-[9px] font-bold'>
                  Gemini
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

type PhotoKind = 'sun' | 'koi' | 'magpie' | 'crane'

interface InstantPhoto {
  kind: PhotoKind
  name: string
  caption: string
  tiltClass: string
  offsetClass: string
}

const INSTANT_PHOTOS: InstantPhoto[] = [
  {
    kind: 'sun',
    name: '山日',
    caption: 'SUN',
    tiltClass: '-rotate-[5deg]',
    offsetClass: 'translate-y-2',
  },
  {
    kind: 'koi',
    name: '锦鲤',
    caption: 'KOI',
    tiltClass: 'rotate-[3.5deg]',
    offsetClass: '-translate-y-1',
  },
  {
    kind: 'magpie',
    name: '喜鹊',
    caption: 'MAGPIE',
    tiltClass: '-rotate-[2.5deg]',
    offsetClass: 'translate-y-3',
  },
  {
    kind: 'crane',
    name: '仙鹤',
    caption: 'CRANE',
    tiltClass: 'rotate-[5deg]',
    offsetClass: 'translate-y-0',
  },
]

function PhotoArtwork(props: { kind: PhotoKind }) {
  if (props.kind === 'sun') {
    return (
      <svg viewBox='0 0 100 92' className='block size-full' aria-hidden='true'>
        <rect width='100' height='92' fill='var(--pc-paper-light)' />
        <circle cx='70' cy='25' r='14' fill='var(--pc-mustard)' />
        <path
          d='M67 4V10M47 10L52 15M38 27H44M90 9L85 14M94 27H89'
          stroke='var(--pc-mustard-deep)'
          strokeWidth='2.4'
        />
        <path
          d='M26 22C33 20 36 28 29 30C24 38 10 35 11 28C4 26 7 17 15 18C18 12 27 14 26 22Z'
          fill='var(--pc-paper-deep)'
          stroke='var(--pc-ink)'
          strokeWidth='1.6'
        />
        <path
          d='M-3 74L23 43L41 62L60 38L103 75V92H-3Z'
          fill='var(--pc-sea-light)'
        />
        <path
          d='M-3 90L24 62L42 78L55 65L103 90V92H-3Z'
          fill='var(--pc-tomato)'
        />
      </svg>
    )
  }

  if (props.kind === 'koi') {
    return (
      <svg viewBox='0 0 100 92' className='block size-full' aria-hidden='true'>
        <rect width='100' height='92' fill='var(--pc-paper-light)' />
        <path
          d='M0 20C24 9 39 28 60 17C77 8 92 16 100 23V41C83 32 70 35 54 43C34 53 16 37 0 46Z'
          fill='var(--pc-sea-light)'
          opacity='0.65'
        />
        <path
          d='M67 39C46 29 26 40 22 58C40 49 50 59 64 66C76 72 88 67 94 58C82 60 74 54 67 39Z'
          fill='var(--pc-tomato)'
          stroke='var(--pc-ink)'
          strokeWidth='2'
        />
        <path
          d='M66 42L78 25L81 42L95 35L84 52Z'
          fill='var(--pc-mustard)'
          stroke='var(--pc-ink)'
          strokeWidth='1.5'
        />
        <path d='M88 52L99 45L93 61Z' fill='var(--pc-ink)' />
        <circle cx='35' cy='52' r='3' fill='var(--pc-paper-light)' />
        <path
          d='M11 76C22 68 32 73 43 67M58 81C69 74 80 77 93 71'
          stroke='var(--pc-sea)'
          strokeWidth='2.5'
          fill='none'
        />
      </svg>
    )
  }

  if (props.kind === 'magpie') {
    return (
      <svg viewBox='0 0 100 92' className='block size-full' aria-hidden='true'>
        <rect width='100' height='92' fill='var(--pc-paper-light)' />
        <path
          d='M-4 83C21 70 28 56 51 48C68 42 79 31 105 28'
          fill='none'
          stroke='var(--pc-ink)'
          strokeWidth='6'
        />
        <path
          d='M35 61C34 43 48 34 62 42C73 48 70 64 57 69C49 73 39 70 35 61Z'
          fill='var(--pc-ink)'
        />
        <path d='M65 44L87 35L77 52Z' fill='var(--pc-ink)' />
        <path d='M45 67L38 85L52 75Z' fill='var(--pc-ink)' />
        <circle cx='59' cy='38' r='8' fill='var(--pc-tomato)' />
        <circle cx='51' cy='26' r='7' fill='var(--pc-tomato)' />
        <circle cx='66' cy='21' r='6' fill='var(--pc-tomato)' />
        <circle cx='61' cy='38' r='1.7' fill='var(--pc-paper-light)' />
      </svg>
    )
  }

  return (
    <svg viewBox='0 0 100 92' className='block size-full' aria-hidden='true'>
      <rect width='100' height='92' fill='var(--pc-paper-light)' />
      <circle cx='72' cy='24' r='18' fill='var(--pc-paper-deep)' />
      <path
        d='M0 72L23 48L41 65L62 40L101 74V92H0Z'
        fill='var(--pc-sea-light)'
        opacity='0.6'
      />
      <path
        d='M46 65C38 50 41 38 51 30C52 43 63 47 64 58C65 68 55 74 46 65Z'
        fill='var(--pc-paper-light)'
        stroke='var(--pc-ink)'
        strokeWidth='2'
      />
      <path
        d='M48 36C55 28 66 27 73 21L66 35L78 39L64 42Z'
        fill='var(--pc-paper-light)'
        stroke='var(--pc-ink)'
        strokeWidth='2'
      />
      <path d='M72 23L87 20L74 28Z' fill='var(--pc-tomato)' />
      <path
        d='M52 67L48 87M56 68L62 84'
        stroke='var(--pc-ink)'
        strokeWidth='2.5'
      />
      <path
        d='M20 25C29 20 34 25 29 31C25 39 11 37 10 30C3 29 5 20 13 20C16 15 24 17 20 25Z'
        fill='var(--pc-paper-light)'
        stroke='var(--pc-ink)'
        strokeWidth='1.7'
      />
    </svg>
  )
}

function CreateExhibit() {
  return (
    <div className='flex h-full items-center justify-center px-2'>
      <div className='flex w-full max-w-[480px] items-center justify-center'>
        {INSTANT_PHOTOS.map((photo, index) => (
          <figure
            key={photo.kind}
            className={cn(
              'group/photo relative w-[30%] max-w-[124px] shrink-0 border-2 border-[var(--pc-ink)] bg-[var(--pc-paper-light)] p-1 pb-1.5 shadow-[2px_3px_0_rgba(23,37,33,0.22)] transition-transform duration-200 hover:z-20 hover:translate-y-[-4px] hover:rotate-0',
              photo.tiltClass,
              photo.offsetClass,
              index > 0 && '-ml-3 sm:-ml-2',
              index === 3 && 'max-[520px]:hidden'
            )}
          >
            <span
              className='absolute -top-2 left-1/2 z-10 h-3 w-8 -translate-x-1/2 rotate-[-2deg] border border-[var(--pc-ink)] bg-[var(--pc-mustard)] opacity-80'
              aria-hidden='true'
            />
            <PhotoArtwork kind={photo.kind} />
            <figcaption className='flex items-baseline justify-between gap-1 px-1 pt-1'>
              <span className='truncate font-serif text-[11px] font-bold'>
                {photo.name}
              </span>
              <span className='pc-kicker truncate text-[7px] text-[var(--pc-tomato)]'>
                {photo.caption}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  )
}

function PythonCode() {
  return (
    <div>
      <div>
        <span className='font-bold'>from</span> openai{' '}
        <span className='font-bold'>import</span> OpenAI
      </div>
      <div>client = OpenAI(</div>
      <div className='pl-4'>
        base_url=
        <span className='text-[var(--pc-tomato)]'>
          &quot;https://your-domain.example/v1&quot;
        </span>
        ,
      </div>
      <div className='pl-4'>
        api_key=
        <span className='text-[var(--pc-sea)]'>&quot;YOUR_API_KEY&quot;</span>,
      </div>
      <div>)</div>
      <div>
        response = client.responses.
        <span className='text-[var(--pc-sea)]'>create</span>(
      </div>
      <div className='pl-4'>
        model=
        <span className='text-[var(--pc-tomato)]'>&quot;gpt-4o&quot;</span>,
        input=
        <span className='text-[var(--pc-tomato)]'>&quot;Hello!&quot;</span>)
      </div>
      <div>
        <span className='font-bold'>print</span>(response.output_text)
      </div>
    </div>
  )
}

function CurlCode() {
  return (
    <div>
      <div>
        curl{' '}
        <span className='text-[var(--pc-sea)]'>
          https://your-domain.example/v1/responses
        </span>{' '}
        \
      </div>
      <div className='pl-4'>
        -H{' '}
        <span className='text-[var(--pc-tomato)]'>
          &quot;Authorization: Bearer YOUR_API_KEY&quot;
        </span>{' '}
        \
      </div>
      <div className='pl-4'>
        -H{' '}
        <span className='text-[var(--pc-tomato)]'>
          &quot;Content-Type: application/json&quot;
        </span>{' '}
        \
      </div>
      <div className='pl-4'>
        -d &apos;{'{'}
        &quot;model&quot;:&quot;gpt-4o&quot;,&quot;input&quot;:&quot;Hello!&quot;
        {'}'}&apos;
      </div>
    </div>
  )
}

function CodeExhibit() {
  const { t } = useTranslation()
  const [language, setLanguage] = useState<'python' | 'curl'>('python')
  const snippet = language === 'python' ? PYTHON_QUICKSTART : CURL_QUICKSTART

  return (
    <div className='relative mx-auto flex h-full w-full max-w-[500px] items-center px-2'>
      <div
        className='relative w-full'
        style={{ filter: 'drop-shadow(3px 4px 0 rgba(23, 37, 33, 0.22))' }}
      >
        <span className='pc-kicker absolute top-0 left-4 z-20 inline-flex h-7 items-center border-2 border-[var(--pc-ink)] bg-[var(--pc-tomato)] px-2.5 text-[9px] text-[var(--pc-paper-light)] shadow-[2px_2px_0_rgba(23,37,33,0.22)]'>
          {t('Integration code')}
        </span>
        <span
          aria-hidden='true'
          className='absolute top-3 right-2.5 z-20 size-2.5 rounded-full border-2 border-[var(--pc-ink)] bg-[var(--pc-paper)]'
        />
        <span
          aria-hidden='true'
          className='absolute top-7 right-2.5 z-20 size-2.5 rounded-full border-2 border-[var(--pc-ink)] bg-[var(--pc-paper)]'
        />
        <div
          className='bg-[var(--pc-ink)] p-[2px]'
          style={{ clipPath: CHAMFER_TAG }}
        >
          <div
            className='overflow-hidden bg-[var(--pc-paper-light)]'
            style={{ clipPath: CHAMFER_TAG }}
          >
            <div className='flex min-h-11 items-center justify-end gap-1.5 border-b-2 border-[var(--pc-ink)] bg-[var(--pc-paper-light)] py-1 pr-5 pl-3 text-[var(--pc-ink)]'>
              <button
                type='button'
                aria-pressed={language === 'python'}
                onClick={() => setLanguage('python')}
                className={cn(
                  'h-11 border-2 border-[var(--pc-ink)] px-2.5 text-[11px] font-bold transition-colors',
                  language === 'python'
                    ? 'bg-[var(--pc-ink)] text-[var(--pc-paper-light)]'
                    : 'bg-[var(--pc-paper)] text-[var(--pc-ink)]'
                )}
              >
                Python
              </button>
              <button
                type='button'
                aria-pressed={language === 'curl'}
                onClick={() => setLanguage('curl')}
                className={cn(
                  'h-11 border-2 border-[var(--pc-ink)] px-2.5 text-[11px] font-bold transition-colors',
                  language === 'curl'
                    ? 'bg-[var(--pc-ink)] text-[var(--pc-paper-light)]'
                    : 'bg-[var(--pc-paper)] text-[var(--pc-ink)]'
                )}
              >
                curl
              </button>
              <CopyButton
                value={snippet}
                variant='outline'
                size='sm'
                className='h-11 !bg-[var(--pc-mustard)] px-2.5 !text-[var(--pc-ink)] hover:!bg-[var(--pc-tomato)] hover:!text-[var(--pc-paper-light)]'
                iconClassName='size-3.5'
              >
                <span className='text-[11px]'>{t('Copy')}</span>
              </CopyButton>
            </div>
            <pre className='mx-1.5 my-1 max-h-[140px] overflow-auto border-2 border-[var(--pc-ink)] bg-[var(--pc-paper)] px-3 py-1 font-mono text-[10px] leading-[1.45] whitespace-pre text-[var(--pc-ink)]'>
              <code>
                {language === 'python' ? <PythonCode /> : <CurlCode />}
              </code>
              <span
                aria-hidden='true'
                className='ml-0.5 inline-block h-3 w-1.5 translate-y-0.5 bg-[var(--pc-mustard)] motion-safe:animate-pulse'
              />
            </pre>
            <span
              aria-hidden='true'
              className='pointer-events-none absolute right-0 bottom-0 size-6 bg-[var(--pc-ink)]'
              style={{ clipPath: 'polygon(100% 0, 0 100%, 100% 100%)' }}
            />
            <span
              aria-hidden='true'
              className='pointer-events-none absolute right-0 bottom-0 size-5 bg-[var(--pc-paper-deep)]'
              style={{ clipPath: 'polygon(100% 0, 0 100%, 100% 100%)' }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export function PapercutExhibits(props: PapercutExhibitsProps) {
  return (
    <div
      id='papercut-scene-panel'
      role='tabpanel'
      aria-labelledby={`papercut-tab-${props.activeScene}`}
      className='pc-scene-exhibit relative w-full overflow-hidden'
    >
      <PanelState
        active={props.activeScene === 'chat'}
        dragging={props.dragging}
      >
        <ChatExhibit />
      </PanelState>
      <PanelState
        active={props.activeScene === 'create'}
        dragging={props.dragging}
      >
        <CreateExhibit />
      </PanelState>
      <PanelState
        active={props.activeScene === 'code'}
        dragging={props.dragging}
      >
        <CodeExhibit />
      </PanelState>
    </div>
  )
}
