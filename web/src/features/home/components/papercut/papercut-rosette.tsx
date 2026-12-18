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
import { useId, useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'

import { cn } from '@/lib/utils'

import {
  isPapercutDetent,
  normalizeAngleDelta,
  PAPERCUT_SCENES,
  type PapercutSceneId,
} from './papercut-scenes'

interface DragState {
  pointerId: number
  startX: number
  startY: number
  startPointerAngle: number
  startRotation: number
  previewRotation: number
  travel: number
  engaged: boolean
}

interface PapercutRosetteProps {
  activeScene: PapercutSceneId
  rotation: number
  dragging: boolean
  onDraggingChange: (dragging: boolean) => void
  onRotationPreview: (rotation: number) => void
  onSceneCommit: (scene: PapercutSceneId, previewRotation: number) => void
  onSceneStep: (direction: number) => void
  onSceneSelect: (scene: PapercutSceneId) => void
}

const TOUCH_INTENT_THRESHOLD = 8
const PETAL_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315] as const
const VALLEY_ANGLES = [
  22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5,
] as const
const DOT_ANGLES = Array.from({ length: 24 }, (_, index) => index * 15)
const FRET_ANGLES = Array.from({ length: 16 }, (_, index) => index * 22.5)

function getSceneAngle(scene: PapercutSceneId) {
  if (scene === 'create') return -120
  if (scene === 'code') return -240
  return 0
}

function SceneIcon(props: { scene: PapercutSceneId }) {
  if (props.scene === 'chat') {
    return (
      <svg viewBox='0 0 76 76' className='size-[48%]' aria-hidden='true'>
        <path d='M8 13H66V50H37L22 64V50H8Z' fill='var(--pc-ink)' />
        <path
          d='M20 25H54V31H20ZM20 38H45V44H20Z'
          fill='var(--pc-paper-light)'
        />
        <path
          d='M43 6H70V34H58L48 43V34H43Z'
          fill='var(--pc-tomato)'
          stroke='var(--pc-paper-light)'
          strokeWidth='3'
        />
      </svg>
    )
  }

  if (props.scene === 'create') {
    return (
      <svg viewBox='0 0 76 76' className='size-[48%]' aria-hidden='true'>
        <path
          d='M9 12H67V64H9Z'
          fill='var(--pc-paper-light)'
          stroke='var(--pc-ink)'
          strokeWidth='5'
        />
        <path d='M13 60L30 35L42 51L51 40L65 60Z' fill='var(--pc-ink)' />
        <circle cx='52' cy='26' r='8' fill='var(--pc-tomato)' />
        <path d='M13 16H65' stroke='var(--pc-ink)' strokeWidth='4' />
      </svg>
    )
  }

  return (
    <svg viewBox='0 0 76 76' className='size-[48%]' aria-hidden='true'>
      <path
        d='M30 16L10 38L30 60'
        fill='none'
        stroke='var(--pc-ink)'
        strokeWidth='8'
        strokeLinecap='square'
        strokeLinejoin='miter'
      />
      <path
        d='M46 16L66 38L46 60'
        fill='none'
        stroke='var(--pc-ink)'
        strokeWidth='8'
        strokeLinecap='square'
        strokeLinejoin='miter'
      />
      <path d='M43 14L33 62' stroke='var(--pc-tomato)' strokeWidth='7' />
    </svg>
  )
}

function SceneAtmosphere(props: { scene: PapercutSceneId }) {
  const rotation = getSceneAngle(props.scene)

  return (
    <>
      <circle
        cx='220'
        cy='220'
        r='218'
        fill='none'
        stroke='var(--pc-ink)'
        strokeWidth='1.4'
        strokeDasharray='2 12'
        opacity={props.scene === 'chat' ? 0.2 : 0}
        className='transition-opacity duration-200'
      />
      <g
        transform={`rotate(${rotation} 220 220)`}
        className='transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
      >
        {props.scene === 'chat' && (
          <g
            fill='var(--pc-tomato)'
            opacity='0.74'
            transform='translate(220 220)'
          >
            {PETAL_ANGLES.map((angle) => (
              <path
                key={angle}
                d='M-34 0H34C46 0 46-17 32-17C27-29 6-28 3-14C-4-25-22-27-28-14C-41-14-46 0-34 0Z'
                transform={`rotate(${angle}) translate(0 -276)`}
              />
            ))}
          </g>
        )}
        {props.scene === 'create' && (
          <g
            fill='var(--pc-mustard-deep)'
            opacity='0.56'
            transform='translate(220 220)'
          >
            {PETAL_ANGLES.map((angle) => (
              <g key={angle} transform={`rotate(${angle}) translate(0 -274)`}>
                <circle cx='0' cy='-10' r='7' />
                <circle cx='10' cy='0' r='7' />
                <circle cx='0' cy='10' r='7' />
                <circle cx='-10' cy='0' r='7' />
                <rect x='-4' y='-4' width='8' height='8' />
              </g>
            ))}
          </g>
        )}
        {props.scene === 'code' && (
          <g
            fill='none'
            stroke='var(--pc-sea)'
            strokeWidth='3'
            opacity='0.58'
            transform='translate(220 220)'
          >
            {FRET_ANGLES.map((angle) => (
              <path
                key={angle}
                d='M-10-5H10V6H-4V0H4'
                transform={`rotate(${angle}) translate(0 -274)`}
              />
            ))}
          </g>
        )}
      </g>
    </>
  )
}

export function PapercutRosette(props: PapercutRosetteProps) {
  const { t } = useTranslation()
  const rawId = useId()
  const id = rawId.replaceAll(/[^a-zA-Z0-9]/g, '')
  const stageRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<DragState | null>(null)
  const activeDefinition =
    PAPERCUT_SCENES.find((scene) => scene.id === props.activeScene) ??
    PAPERCUT_SCENES[0]
  const activeIndex = Math.max(
    PAPERCUT_SCENES.findIndex((scene) => scene.id === props.activeScene),
    0
  )

  const pointerAngle = (clientX: number, clientY: number) => {
    const rect = stageRef.current?.getBoundingClientRect()
    if (!rect) return 0
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    return (Math.atan2(clientY - centerY, clientX - centerX) * 180) / Math.PI
  }

  const resetDrag = () => {
    dragRef.current = null
    props.onDraggingChange(false)
  }

  const handlePointerDown = (event: PointerEvent<SVGPathElement>) => {
    if (dragRef.current) return
    if (event.pointerType === 'mouse' && event.button !== 0) return

    const engaged = event.pointerType !== 'touch'
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startPointerAngle: pointerAngle(event.clientX, event.clientY),
      startRotation: props.rotation,
      previewRotation: props.rotation,
      travel: 0,
      engaged,
    }

    event.currentTarget.setPointerCapture(event.pointerId)
    props.onDraggingChange(engaged)
    if (engaged) {
      event.preventDefault()
    }
  }

  const handlePointerMove = (event: PointerEvent<SVGPathElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return

    if (!drag.engaged) {
      const deltaX = event.clientX - drag.startX
      const deltaY = event.clientY - drag.startY
      if (
        Math.max(Math.abs(deltaX), Math.abs(deltaY)) < TOUCH_INTENT_THRESHOLD
      ) {
        return
      }
      if (Math.abs(deltaX) <= Math.abs(deltaY)) {
        resetDrag()
        return
      }
      drag.engaged = true
      drag.startX = event.clientX
      drag.startY = event.clientY
      drag.startPointerAngle = pointerAngle(event.clientX, event.clientY)
      drag.startRotation = props.rotation
      event.currentTarget.setPointerCapture(event.pointerId)
      props.onDraggingChange(true)
    }

    event.preventDefault()
    const delta = normalizeAngleDelta(
      pointerAngle(event.clientX, event.clientY) - drag.startPointerAngle
    )
    drag.travel = Math.max(drag.travel, Math.abs(delta))
    drag.previewRotation = drag.startRotation + delta
    props.onRotationPreview(drag.previewRotation)
  }

  const finishDrag = (event: PointerEvent<SVGPathElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return

    const previewRotation = drag.previewRotation
    const travel = drag.travel
    resetDrag()

    if (travel < 12) {
      props.onRotationPreview(drag.startRotation)
      return
    }

    let nearest = PAPERCUT_SCENES[0]
    let nearestDistance = Number.POSITIVE_INFINITY
    for (const scene of PAPERCUT_SCENES) {
      const distance = Math.abs(
        normalizeAngleDelta(previewRotation - scene.angle)
      )
      if (distance < nearestDistance) {
        nearest = scene
        nearestDistance = distance
      }
    }
    props.onSceneCommit(nearest.id, previewRotation)
  }

  const cancelDrag = (event: PointerEvent<SVGPathElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    props.onRotationPreview(drag.startRotation)
    resetDrag()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    let direction: number | null = null
    let targetIndex: number | null = null

    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') direction = 1
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') direction = -1
    if (event.key === 'Home') targetIndex = 0
    if (event.key === 'End') targetIndex = PAPERCUT_SCENES.length - 1

    if (direction === null && targetIndex === null) return
    event.preventDefault()

    if (targetIndex !== null) {
      props.onSceneSelect(PAPERCUT_SCENES[targetIndex].id)
    } else if (direction !== null) {
      props.onSceneStep(direction)
    }
  }

  const nearDetent = isPapercutDetent(props.rotation)
  const sceneName = t(activeDefinition.labelKey)

  return (
    <div
      ref={stageRef}
      className='group/rosette relative aspect-square w-full select-none'
    >
      <svg
        className='absolute inset-[-14%] size-[128%]'
        viewBox='0 0 440 440'
        aria-hidden='true'
      >
        <circle
          cx='220'
          cy='220'
          r='216'
          fill='var(--pc-paper-light)'
          opacity='0.72'
        />
        <circle
          cx='220'
          cy='220'
          r='214'
          fill='none'
          stroke='var(--pc-ink)'
          strokeWidth='1.5'
          opacity='0.24'
        />
        <SceneAtmosphere scene={props.activeScene} />
      </svg>

      <div
        className='absolute inset-0 z-10 rounded-full transition-[filter] duration-200'
        style={{
          filter: 'drop-shadow(2px 3px 0 rgba(23, 37, 33, 0.22))',
        }}
      >
        <div
          className={cn(
            'size-full',
            !props.dragging &&
              'transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
          )}
          style={{ transform: `rotate(${props.rotation}deg)` }}
        >
          <svg
            viewBox='0 0 440 440'
            className='block size-full'
            aria-hidden='true'
          >
            <defs>
              <path
                id={`${id}-outline`}
                d='M152.6 57.4C162.1 30.7 193.7 5.6 220-2C246.3 5.6 277.9 30.7 287.4 57.4C313 45.2 353 49.8 377 63C390.2 87 394.8 127 382.6 152.6C409.3 162.1 434.4 193.7 442 220C434.4 246.3 409.3 277.9 382.6 287.4C394.8 313 390.2 353 377 377C353 390.2 313 394.8 287.4 382.6C277.9 409.3 246.3 434.4 220 442C193.7 434.4 162.1 409.3 152.6 382.6C127 394.8 87 390.2 63 377C49.8 353 45.2 313 57.4 287.4C30.7 277.9 5.6 246.3-2 220C5.6 193.7 30.7 162.1 57.4 152.6C45.2 127 49.8 87 63 63C87 49.8 127 45.2 152.6 57.4Z'
              />
              <path id={`${id}-leaf`} d='M0-15C7-7 7 6 0 14C-7 6-7-7 0-15Z' />
              <g id={`${id}-petal-cuts`}>
                <use
                  href={`#${id}-leaf`}
                  transform='rotate(-9) translate(0 -184) scale(.68)'
                />
                <use
                  href={`#${id}-leaf`}
                  transform='rotate(-4.5) translate(0 -186) scale(.8)'
                />
                <use
                  href={`#${id}-leaf`}
                  transform='translate(0 -187) scale(.92)'
                />
                <use
                  href={`#${id}-leaf`}
                  transform='rotate(4.5) translate(0 -186) scale(.8)'
                />
                <use
                  href={`#${id}-leaf`}
                  transform='rotate(9) translate(0 -184) scale(.68)'
                />
              </g>
              <mask
                id={`${id}-cut`}
                maskUnits='userSpaceOnUse'
                maskContentUnits='userSpaceOnUse'
                x='0'
                y='0'
                width='440'
                height='440'
              >
                <use href={`#${id}-outline`} fill='#fff' />
                <circle cx='220' cy='220' r='136' fill='#000' />
                <g fill='#000' transform='translate(220 220)'>
                  {PETAL_ANGLES.map((angle, index) => (
                    <g key={angle} transform={`rotate(${angle})`}>
                      <use href={`#${id}-petal-cuts`} />
                      <path
                        d='M0-12L8 0L0 12L-8 0Z'
                        transform={`rotate(${VALLEY_ANGLES[index] - angle}) translate(0 -164) scale(1.15)`}
                      />
                      <path d='M0-222L6-211L0-203L-6-211Z' />
                    </g>
                  ))}
                </g>
              </mask>
            </defs>

            <use
              href={`#${id}-outline`}
              fill='var(--pc-tomato)'
              mask={`url(#${id}-cut)`}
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
            <g fill='var(--pc-tomato)' transform='translate(220 220)'>
              {DOT_ANGLES.map((angle) => (
                <circle
                  key={angle}
                  cx='0'
                  cy='-118'
                  r='2.8'
                  transform={`rotate(${angle})`}
                />
              ))}
            </g>

            <g transform='translate(220 220)'>
              {PAPERCUT_SCENES.map((scene) => {
                const isActive = scene.id === props.activeScene
                return (
                  <g
                    key={scene.id}
                    transform={`rotate(${Math.abs(scene.angle)})`}
                  >
                    <path
                      d='M-15-194H15V-182L10-176H-10L-15-182Z'
                      fill={isActive ? 'var(--pc-ink)' : 'var(--pc-mustard)'}
                      stroke='var(--pc-ink)'
                      strokeWidth='2'
                    />
                    <text
                      x='0'
                      y='-185'
                      textAnchor='middle'
                      dominantBaseline='middle'
                      fill={
                        isActive ? 'var(--pc-paper-light)' : 'var(--pc-ink)'
                      }
                      fontSize='15.5'
                      fontWeight='800'
                    >
                      {scene.tag}
                    </text>
                  </g>
                )
              })}
            </g>
          </svg>
        </div>
      </div>

      <div className='pointer-events-none absolute inset-0 z-20 grid place-items-center'>
        <div
          key={props.activeScene}
          className='animate-in fade-in-0 zoom-in-95 flex aspect-square w-[46%] flex-col items-center justify-center gap-1 rounded-full border-2 border-[var(--pc-ink)] bg-[var(--pc-paper-light)] text-[var(--pc-ink)] shadow-[2px_3px_0_rgba(23,37,33,0.22)] duration-300'
        >
          <SceneIcon scene={props.activeScene} />
          <span className='text-xs font-extrabold tracking-tight sm:text-sm'>
            {sceneName}
          </span>
        </div>
      </div>

      <svg
        className='pointer-events-none absolute inset-0 z-30 size-full'
        viewBox='0 0 440 440'
        aria-hidden='true'
      >
        <path
          d='M210 1H230V10H224V19L220 23L216 19V10H210Z'
          transform='translate(2 3)'
          fill='rgba(23,37,33,0.24)'
        />
        <path
          d='M210 1H230V10H224V19L220 23L216 19V10H210Z'
          fill={
            nearDetent ? 'var(--pc-tomato-bright)' : 'var(--pc-paper-light)'
          }
          stroke='var(--pc-ink)'
          strokeWidth='2.4'
          strokeLinejoin='miter'
          className='transition-colors duration-150'
        />
        <circle cx='220' cy='6.5' r='3.2' fill='var(--pc-paper-deep)' />
      </svg>

      <div
        role='slider'
        tabIndex={0}
        aria-label={`${t('Chat')} / ${t('Create')} / ${t('Code')}`}
        aria-valuemin={0}
        aria-valuemax={PAPERCUT_SCENES.length - 1}
        aria-valuenow={activeIndex}
        aria-valuetext={`${sceneName}, ${activeDefinition.endpoint}`}
        onKeyDown={handleKeyDown}
        className='absolute inset-0 z-40 rounded-full outline-none'
        style={{ touchAction: 'pan-y' }}
      >
        <svg className='absolute inset-0 size-full' viewBox='0 0 440 440'>
          <path
            d='M220 2a218 218 0 1 0 0 436a218 218 0 1 0 0-436ZM220 136a84 84 0 1 1 0 168a84 84 0 1 1 0-168Z'
            fill='transparent'
            fillRule='evenodd'
            pointerEvents='all'
            className='cursor-grab active:cursor-grabbing'
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={cancelDrag}
          />
        </svg>
      </div>
    </div>
  )
}
