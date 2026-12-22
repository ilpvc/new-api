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

import { PapercutRing, PapercutSceneAtmosphere } from './papercut-ring-art'
import {
  isPapercutDetent,
  nearestPapercutScene,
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
  const ringScene = props.dragging
    ? nearestPapercutScene(props.rotation)
    : props.activeScene

  return (
    <div
      ref={stageRef}
      className='group/rosette relative aspect-square w-full select-none'
    >
      <svg
        className='absolute inset-0 size-full'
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
      </svg>
      <PapercutSceneAtmosphere scene={props.activeScene} />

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
          <PapercutRing id={id} activeScene={ringScene} />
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
