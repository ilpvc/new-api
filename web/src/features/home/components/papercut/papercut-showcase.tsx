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
import { useCallback, useRef, useState, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'

import { cn } from '@/lib/utils'

import { PapercutExhibits } from './papercut-exhibits'
import { PapercutRosette } from './papercut-rosette'
import {
  nearestEquivalentAngle,
  PAPERCUT_SCENES,
  type PapercutSceneId,
} from './papercut-scenes'

interface PapercutShowcaseProps {
  activeScene: PapercutSceneId
  onActiveSceneChange: (scene: PapercutSceneId) => void
}

function sceneIndex(scene: PapercutSceneId): number {
  return PAPERCUT_SCENES.findIndex((item) => item.id === scene)
}

export function PapercutShowcase(props: PapercutShowcaseProps) {
  const { t } = useTranslation()
  const [rotation, setRotation] = useState(
    PAPERCUT_SCENES[sceneIndex(props.activeScene)]?.angle ?? 0
  )
  const [dragging, setDragging] = useState(false)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const activeIndex = Math.max(sceneIndex(props.activeScene), 0)
  const activeDefinition = PAPERCUT_SCENES[activeIndex]

  const selectScene = useCallback(
    (sceneId: PapercutSceneId, previewRotation?: number) => {
      const scene = PAPERCUT_SCENES.find((item) => item.id === sceneId)
      if (!scene) return

      const reference =
        previewRotation === undefined ? rotation : previewRotation
      setRotation(nearestEquivalentAngle(scene.angle, reference))
      props.onActiveSceneChange(sceneId)
    },
    [props, rotation]
  )

  const stepScene = useCallback(
    (direction: number) => {
      const nextIndex =
        (activeIndex + direction + PAPERCUT_SCENES.length) %
        PAPERCUT_SCENES.length
      selectScene(PAPERCUT_SCENES[nextIndex].id)
    },
    [activeIndex, selectScene]
  )

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex = index
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % PAPERCUT_SCENES.length
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + PAPERCUT_SCENES.length) % PAPERCUT_SCENES.length
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = PAPERCUT_SCENES.length - 1
    } else {
      return
    }

    event.preventDefault()
    tabRefs.current[nextIndex]?.focus()
    selectScene(PAPERCUT_SCENES[nextIndex].id)
  }

  return (
    <div className='flex w-full flex-col items-center gap-2'>
      <div
        aria-hidden='true'
        className='inline-flex h-8 items-center gap-2 border-2 border-[var(--pc-ink)] bg-[var(--pc-paper-light)] px-3 font-mono text-[10px] font-bold tracking-[0.12em] text-[var(--pc-ink)] uppercase shadow-[2px_3px_0_rgba(23,37,33,0.22)]'
      >
        <span className='text-sm leading-none'>↻</span>
        {t('Drag outer ring · Switch scene')}
      </div>

      <div className='w-[min(86vw,clamp(340px,43svh,400px))] max-w-full'>
        <PapercutRosette
          activeScene={props.activeScene}
          rotation={rotation}
          dragging={dragging}
          onDraggingChange={setDragging}
          onRotationPreview={setRotation}
          onSceneCommit={selectScene}
          onSceneStep={stepScene}
          onSceneSelect={(scene) => selectScene(scene)}
        />
      </div>

      <div
        aria-live='polite'
        className='flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 px-2 text-center font-mono text-[12px] leading-5 text-[var(--pc-ink)]'
      >
        <span className='font-bold'>{activeDefinition.route}</span>
        <span aria-hidden='true'>·</span>
        <span>{t(activeDefinition.labelKey)}</span>
        <span aria-hidden='true'>/</span>
        <code>{activeDefinition.endpoint}</code>
        <span aria-hidden='true'>/</span>
        <span className='font-bold text-[var(--pc-tomato)]'>
          {t('40+ upstreams → 1 key')}
        </span>
      </div>

      <div
        role='tablist'
        aria-label={`${t('Chat')} / ${t('Create')} / ${t('Code')}`}
        className='flex items-center gap-1.5'
      >
        {PAPERCUT_SCENES.map((scene, index) => {
          const selected = scene.id === props.activeScene
          return (
            <button
              key={scene.id}
              ref={(element) => {
                tabRefs.current[index] = element
              }}
              id={`papercut-tab-${scene.id}`}
              type='button'
              role='tab'
              aria-selected={selected}
              aria-controls='papercut-scene-panel'
              tabIndex={selected ? 0 : -1}
              onClick={() => selectScene(scene.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              className={cn(
                'h-11 min-w-[58px] border-2 border-[var(--pc-ink)] px-3 text-[13px] font-bold transition-colors',
                selected
                  ? 'bg-[var(--pc-ink)] text-[var(--pc-paper-light)]'
                  : 'bg-[var(--pc-paper-light)] text-[var(--pc-ink)] hover:bg-[var(--pc-paper-deep)]'
              )}
            >
              {t(scene.labelKey)}
            </button>
          )
        })}
      </div>

      <PapercutExhibits activeScene={props.activeScene} dragging={dragging} />
    </div>
  )
}
