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
import { useEffect, useRef } from 'react'

import { cn } from '@/lib/utils'

import {
  createTideScene,
  STATIC_TIDE_TIME,
  TIDE_BAND_COUNT,
  TIDE_PALETTE_SIZE,
} from './tidal-surface-renderer'

interface TidalBackdropProps {
  className?: string
}

const FRAME_INTERVAL = 1000 / 30

export function TidalBackdrop(props: TidalBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const context = canvas.getContext('2d')
    if (!context) {
      canvas.dataset.canvasState = 'unsupported'
      return
    }

    const scene = createTideScene(canvas, context)
    const motionQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : undefined
    let reducedMotion = motionQuery?.matches ?? false
    let elapsed = STATIC_TIDE_TIME
    let animationFrame = 0
    let lastFrameTime = 0
    let lastDrawTime = 0
    let isVisible = true

    const canAnimate = () => !reducedMotion && isVisible && !document.hidden

    const draw = () => {
      scene.render(elapsed)
      lastDrawTime = performance.now()
    }

    const resize = () => {
      const bounds = canvas.getBoundingClientRect()
      const width = Math.max(1, bounds.width)
      const height = Math.max(1, bounds.height)
      const dpr = Math.min(window.devicePixelRatio || 1, width < 640 ? 1.5 : 2)
      scene.resize(width, height, dpr)
      draw()
    }

    const tick = (timestamp: number) => {
      animationFrame = 0
      if (!canAnimate()) return

      if (lastFrameTime === 0) lastFrameTime = timestamp
      const delta = Math.min(50, Math.max(0, timestamp - lastFrameTime))
      elapsed += delta / 1000
      lastFrameTime = timestamp

      if (timestamp - lastDrawTime >= FRAME_INTERVAL) {
        draw()
        lastDrawTime = timestamp
      }
      animationFrame = window.requestAnimationFrame(tick)
    }

    const syncMotion = () => {
      if (canAnimate()) {
        canvas.dataset.canvasState = 'running'
        lastFrameTime = 0
        if (animationFrame === 0) {
          animationFrame = window.requestAnimationFrame(tick)
        }
        return
      }

      if (animationFrame !== 0) {
        window.cancelAnimationFrame(animationFrame)
        animationFrame = 0
      }
      canvas.dataset.canvasState = reducedMotion ? 'static' : 'paused'
      draw()
    }

    const handleVisibilityChange = () => {
      syncMotion()
    }

    const handleMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches
      syncMotion()
    }

    const handleThemeChange = () => {
      scene.refreshTheme()
      draw()
    }

    resize()
    syncMotion()

    const resizeObserver =
      typeof ResizeObserver === 'undefined'
        ? undefined
        : new ResizeObserver(resize)
    resizeObserver?.observe(canvas)

    const intersectionObserver =
      typeof IntersectionObserver === 'undefined'
        ? undefined
        : new IntersectionObserver((entries) => {
            const entry = entries[0]
            if (!entry) return
            isVisible = entry.isIntersecting
            syncMotion()
          })
    intersectionObserver?.observe(canvas)

    const themeObserver = new MutationObserver(handleThemeChange)
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'style'],
    })
    themeObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ['class', 'data-theme-preset'],
    })

    document.addEventListener('visibilitychange', handleVisibilityChange)
    motionQuery?.addEventListener('change', handleMotionChange)

    return () => {
      if (animationFrame !== 0) {
        window.cancelAnimationFrame(animationFrame)
      }
      resizeObserver?.disconnect()
      intersectionObserver?.disconnect()
      themeObserver.disconnect()
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      motionQuery?.removeEventListener('change', handleMotionChange)
    }
  }, [])

  return (
    <div
      aria-hidden='true'
      className={cn('home-tidal-backdrop', props.className)}
      data-motion='slow'
      data-slot='home-tidal-backdrop'
    >
      <canvas
        ref={canvasRef}
        aria-hidden='true'
        className='home-tidal-surface'
        data-renderer='heightfield'
        data-slot='home-tidal-canvas'
        data-tide-bands={TIDE_BAND_COUNT}
        data-tide-palette={TIDE_PALETTE_SIZE}
      />
    </div>
  )
}
