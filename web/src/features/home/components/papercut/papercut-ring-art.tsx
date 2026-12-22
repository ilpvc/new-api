import { useId } from 'react'

import { PAPERCUT_SCENES, type PapercutSceneId } from './papercut-scenes'

interface PapercutRingProps {
  id: string
  activeScene: PapercutSceneId
}

const PETAL_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315] as const
const BEAD_ANGLES = Array.from({ length: 24 }, (_, index) => index * 15)
const FLOWER_ANGLES = Array.from({ length: 16 }, (_, index) => index * 22.5)

const PETAL_PATHS: Record<PapercutSceneId, string> = {
  chat: 'M0-223C24-219 52-203 64-178C75-155 69-136 51-130C33-124 14-116 0-100C-14-116-33-124-51-130C-69-136-75-155-64-178C-52-203-24-219 0-223Z',
  create:
    'M0-225C16-206 40-190 50-159C58-135 40-125 21-124C12-123 5-114 0-103C-5-114-12-123-21-124C-40-125-58-135-50-159C-40-190-16-206 0-225Z',
  code: 'M0-223L30-212L50-184L68-156L55-135L34-130L18-122L0-102L-18-122L-34-130L-55-135L-68-156L-50-184L-30-212Z',
}

function ChatPetalCutouts() {
  return (
    <>
      <g fill='#000'>
        <path d='M0-181C-8-170-9-158 0-148C9-158 8-170 0-181Z' />
        <path d='M-40-172C-49-160-48-148-40-139C-33-150-34-162-40-172Z' />
        <path d='M40-172C49-160 48-148 40-139C33-150 34-162 40-172Z' />
        <circle cx='-22' cy='-198' r='4' />
        <circle cx='22' cy='-198' r='4' />
      </g>
      <path
        d='M-18-203C-18-213-5-217 0-208C5-217 18-213 18-203C18-195 9-191 4-197C0-184-9-181-14-187C-18-192-14-200-8-198'
        fill='none'
        stroke='#000'
        strokeWidth='4.4'
        strokeLinejoin='miter'
      />
    </>
  )
}

function CreatePetalCutouts() {
  return (
    <g fill='#000'>
      <path d='M-10-213L-5-205L0-213L5-205L10-213Z' />
      <g transform='translate(0 -187)'>
        <path d='M0-16C8-14 10-6 4-1C-2-5-4-10 0-16Z' />
        <path d='M16 0C14 8 6 10 1 4C5-2 10-4 16 0Z' />
        <path d='M0 16C-8 14-10 6-4 1C2 5 4 10 0 16Z' />
        <path d='M-16 0C-14-8-6-10-1-4C-5 2-10 4-16 0Z' />
      </g>
      <circle cx='-25' cy='-187' r='3.5' />
      <circle cx='25' cy='-187' r='3.5' />
      <path d='M-12-151C-22-154-31-148-35-139C-26-144-17-143-11-137Z' />
      <path d='M12-151C22-154 31-148 35-139C26-144 17-143 11-137Z' />
    </g>
  )
}

function CodePetalCutouts() {
  return (
    <>
      <path
        d='M-15-207H15V-181H-6V-191H6V-198H-2'
        fill='none'
        stroke='#000'
        strokeWidth='4.6'
        strokeLinecap='square'
        strokeLinejoin='miter'
      />
      <g fill='#000'>
        <rect x='-5' y='-170' width='10' height='10' />
        <path d='M-36-178L-28-186L-20-178L-28-170Z' />
        <path d='M36-178L28-186L20-178L28-170Z' />
        <path d='M-11-151L0-162L11-151L0-140Z' />
      </g>
    </>
  )
}

function ScenePetalCutouts(props: { scene: PapercutSceneId }) {
  if (props.scene === 'create') return <CreatePetalCutouts />
  if (props.scene === 'code') return <CodePetalCutouts />
  return <ChatPetalCutouts />
}

function SceneCenterOrnament(props: { scene: PapercutSceneId }) {
  if (props.scene === 'create') {
    return (
      <g fill='var(--pc-tomato)'>
        {FLOWER_ANGLES.map((angle) => (
          <path
            key={angle}
            d='M0-123L5-117L0-111L-5-117Z'
            transform={`rotate(${angle})`}
          />
        ))}
      </g>
    )
  }

  if (props.scene === 'code') {
    return (
      <g
        fill='none'
        stroke='var(--pc-tomato)'
        strokeWidth='2'
        transform='translate(220 220)'
      >
        {FLOWER_ANGLES.map((angle) => (
          <rect
            key={angle}
            x='-4'
            y='-121'
            width='8'
            height='8'
            transform={`rotate(${angle})`}
          />
        ))}
      </g>
    )
  }

  return (
    <g fill='var(--pc-tomato)' transform='translate(220 220)'>
      {BEAD_ANGLES.map((angle) => (
        <circle
          key={angle}
          cx='0'
          cy='-118'
          r='2.8'
          transform={`rotate(${angle})`}
        />
      ))}
    </g>
  )
}

export function PapercutRing(props: PapercutRingProps) {
  const maskId = `${props.id}-ring-mask`
  const petalPath = PETAL_PATHS[props.activeScene]

  return (
    <svg viewBox='0 0 440 440' className='block size-full' aria-hidden='true'>
      <defs>
        <mask
          id={maskId}
          maskUnits='userSpaceOnUse'
          maskContentUnits='userSpaceOnUse'
          x='0'
          y='0'
          width='440'
          height='440'
        >
          <g transform='translate(220 220)'>
            <g fill='#fff'>
              {PETAL_ANGLES.map((angle) => (
                <path
                  key={angle}
                  d={petalPath}
                  transform={`rotate(${angle})`}
                />
              ))}
              <circle r='150' />
            </g>
            <circle r='136' fill='#000' />
            {PETAL_ANGLES.map((angle) => (
              <g key={angle} transform={`rotate(${angle})`}>
                <ScenePetalCutouts scene={props.activeScene} />
              </g>
            ))}
          </g>
        </mask>
      </defs>

      <g
        key={props.activeScene}
        data-papercut-motif={props.activeScene}
        className='animate-in fade-in-0 duration-300'
      >
        <rect
          width='440'
          height='440'
          fill='var(--pc-tomato)'
          mask={`url(#${maskId})`}
        />
        <circle
          cx='220'
          cy='220'
          r='136'
          fill='none'
          stroke='var(--pc-tomato)'
          strokeWidth='3'
        />
        <circle
          cx='220'
          cy='220'
          r='130'
          fill='none'
          stroke='var(--pc-tomato)'
          strokeWidth='2'
        />

        <SceneCenterOrnament scene={props.activeScene} />

        <g transform='translate(220 220)'>
          {PAPERCUT_SCENES.map((scene) => {
            const isActive = scene.id === props.activeScene
            return (
              <g key={scene.id} transform={`rotate(${Math.abs(scene.angle)})`}>
                <circle
                  cx='0'
                  cy='-185'
                  r='11'
                  fill={isActive ? 'var(--pc-ink)' : 'var(--pc-mustard)'}
                  stroke='var(--pc-ink)'
                  strokeWidth='2'
                />
                <path
                  d='M0-191L6-185L0-179L-6-185Z'
                  fill={isActive ? 'var(--pc-paper-light)' : 'var(--pc-ink)'}
                />
              </g>
            )
          })}
        </g>
      </g>
    </svg>
  )
}

export function PapercutSceneAtmosphere(props: { scene: PapercutSceneId }) {
  const rawId = useId()
  const id = rawId.replaceAll(/[^a-zA-Z0-9]/g, '')

  return (
    <svg
      className='pointer-events-none absolute -inset-[16%] z-0 size-[132%]'
      viewBox='0 0 600 600'
      aria-hidden='true'
    >
      <defs>
        <clipPath id={`${id}-disc`}>
          <circle cx='300' cy='300' r='292' />
        </clipPath>
        <pattern
          id={`${id}-lattice`}
          width='56'
          height='56'
          patternUnits='userSpaceOnUse'
        >
          <path
            d='M0 28H56M28 0V56M0 0L56 56M56 0L0 56'
            stroke='var(--pc-sea)'
            strokeWidth='2.6'
          />
          <rect
            x='14'
            y='14'
            width='28'
            height='28'
            fill='none'
            stroke='var(--pc-sea)'
            strokeWidth='1.8'
          />
        </pattern>
      </defs>

      <g
        key={props.scene}
        data-papercut-atmosphere={props.scene}
        className='animate-in fade-in-0 duration-300'
      >
        {props.scene === 'chat' && (
          <>
            <circle
              cx='300'
              cy='300'
              r='292'
              fill='var(--pc-paper-light)'
              opacity='0.7'
            />
            <circle
              cx='300'
              cy='300'
              r='286'
              fill='none'
              stroke='var(--pc-ink)'
              strokeWidth='2'
              strokeDasharray='2 12'
              opacity='0.24'
            />
            <g fill='var(--pc-tomato)' opacity='0.22'>
              <path d='M26 376C26 356 48 346 66 356C76 334 108 336 118 362C140 356 158 372 158 388H26Z' />
              <path d='M442 188C444 170 462 160 478 170C488 150 518 154 526 178C546 174 562 188 562 202H442Z' />
            </g>
          </>
        )}

        {props.scene === 'create' && (
          <>
            <circle
              cx='300'
              cy='300'
              r='292'
              fill='var(--pc-mustard)'
              opacity='0.16'
            />
            <circle
              cx='300'
              cy='300'
              r='282'
              fill='none'
              stroke='var(--pc-mustard-deep)'
              strokeWidth='2.4'
              strokeDasharray='4 13'
              opacity='0.48'
            />
            <g fill='var(--pc-tomato)' opacity='0.28'>
              {PETAL_ANGLES.map((angle) => (
                <path
                  key={angle}
                  d='M300 290C312 275 328 275 334 290C326 303 312 305 300 290Z'
                  transform={`rotate(${angle} 300 300)`}
                />
              ))}
            </g>
          </>
        )}

        {props.scene === 'code' && (
          <>
            <circle
              cx='300'
              cy='300'
              r='292'
              fill='var(--pc-paper-deep)'
              opacity='0.52'
            />
            <rect
              width='600'
              height='600'
              fill={`url(#${id}-lattice)`}
              clipPath={`url(#${id}-disc)`}
              opacity='0.16'
            />
            <circle
              cx='300'
              cy='300'
              r='292'
              fill='none'
              stroke='var(--pc-sea)'
              strokeWidth='3'
              opacity='0.32'
            />
          </>
        )}
      </g>
    </svg>
  )
}
