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

type Ball = {
  element: HTMLElement
  x: number
  y: number
  vx: number
  vy: number
  radius: number
}

/** Animate decorative balls once, using the container as an invisible boundary. */
export function useFallingBalls() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const elements = [
      ...container.querySelectorAll<HTMLElement>('[data-falling-ball]'),
    ]
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    let balls: Ball[] = []
    let frame = 0
    let previous = 0
    let elapsed = 0
    let visible = typeof IntersectionObserver === 'undefined'
    let width = 0
    let height = 0
    let started = false
    let finished = false

    const restore = () => {
      for (const element of elements) {
        element.style.removeProperty('position')
        element.style.removeProperty('left')
        element.style.removeProperty('top')
        element.style.removeProperty('transform')
      }
    }

    const stop = () => {
      if (frame) window.cancelAnimationFrame(frame)
      frame = 0
      previous = 0
    }

    const draw = () => {
      for (const ball of balls) {
        ball.element.style.transform = `translate3d(${ball.x - ball.radius}px, ${ball.y - ball.radius}px, 0)`
      }
    }

    const initialise = () => {
      width = container.clientWidth
      height = container.clientHeight
      if (!width || !height) return false
      const dropHeight = Math.max(
        180,
        container.getBoundingClientRect().top - 76
      )
      balls = elements.map((element, index) => {
        const radius = element.offsetWidth / 2
        element.style.position = 'absolute'
        element.style.left = '0'
        element.style.top = '0'
        const columns = Math.max(1, Math.floor(width / (radius * 2.25)))
        const column = (index * 3 + Math.floor(index / columns)) % columns
        return {
          element,
          radius,
          x: Math.max(
            radius,
            Math.min(width - radius, (width * (column + 0.5)) / columns)
          ),
          y:
            -dropHeight -
            radius -
            Math.floor(index / columns) * radius * 2.3 -
            (index % 3) * radius * 0.8,
          vx: (index % 2 ? 1 : -1) * 30,
          vy: 0,
        }
      })
      draw()
      return true
    }

    const tick = (time: number) => {
      frame = 0
      if (!visible || document.hidden || motion?.matches || finished) return
      if (!previous) previous = time
      const delta = Math.min((time - previous) / 1000, 0.032)
      previous = time
      elapsed += delta
      for (const ball of balls) {
        ball.vy += 1100 * delta
        ball.x += ball.vx * delta
        ball.y += ball.vy * delta
        if (ball.x < ball.radius || ball.x > width - ball.radius) {
          ball.x = Math.max(ball.radius, Math.min(width - ball.radius, ball.x))
          ball.vx *= -0.78
        }
        if (ball.y > height - ball.radius) {
          ball.y = height - ball.radius
          ball.vy *= -0.72
          ball.vx *= 0.94
          if (Math.abs(ball.vy) < 18) ball.vy = 0
        }
      }
      for (let i = 0; i < balls.length; i++) {
        for (let j = i + 1; j < balls.length; j++) {
          const a = balls[i]
          const b = balls[j]
          const dx = b.x - a.x
          const dy = b.y - a.y
          const distance = Math.hypot(dx, dy)
          const overlap = a.radius + b.radius - distance
          if (overlap <= 0) continue
          const nx = distance ? dx / distance : 1
          const ny = distance ? dy / distance : 0
          a.x -= (nx * overlap) / 2
          a.y -= (ny * overlap) / 2
          b.x += (nx * overlap) / 2
          b.y += (ny * overlap) / 2
          const speed = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
          if (speed < 0) {
            const impulse = -speed * 0.86
            a.vx -= impulse * nx
            a.vy -= impulse * ny
            b.vx += impulse * nx
            b.vy += impulse * ny
          }
        }
      }
      for (const ball of balls) {
        ball.x = Math.max(ball.radius, Math.min(width - ball.radius, ball.x))
        ball.y = Math.min(height - ball.radius, ball.y)
      }
      draw()
      if (elapsed >= 10) {
        finished = true
        return
      }
      frame = window.requestAnimationFrame(tick)
    }

    const sync = () => {
      stop()
      if (motion?.matches) {
        restore()
        started = false
        finished = false
        elapsed = 0
        return
      }
      if (!visible || document.hidden || finished) return
      if (!started) {
        if (!initialise()) return
        started = true
      }
      frame = window.requestAnimationFrame(tick)
    }

    const resize = () => {
      if (!started || motion?.matches) {
        sync()
        return
      }
      const oldWidth = width
      width = container.clientWidth
      height = container.clientHeight
      for (const ball of balls) {
        ball.x = Math.max(
          ball.radius,
          Math.min(width - ball.radius, (ball.x * width) / oldWidth)
        )
        ball.y = Math.min(height - ball.radius, ball.y)
      }
      draw()
      if (finished) {
        finished = false
        elapsed = 7
        sync()
      }
    }
    const intersection =
      typeof IntersectionObserver === 'undefined'
        ? undefined
        : new IntersectionObserver((entries) => {
            visible = entries[0]?.isIntersecting ?? false
            sync()
          })
    const observer =
      typeof ResizeObserver === 'undefined'
        ? undefined
        : new ResizeObserver(resize)
    intersection?.observe(container)
    observer?.observe(container)
    motion?.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    window.addEventListener('resize', resize)
    sync()
    return () => {
      stop()
      intersection?.disconnect()
      observer?.disconnect()
      motion?.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('resize', resize)
      restore()
    }
  }, [])

  return containerRef
}
