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
export const TIDE_BAND_COUNT = 32
export const TIDE_PALETTE_SIZE = 7
export const STATIC_TIDE_TIME = 14.6

type Rgb = readonly [red: number, green: number, blue: number]

interface SeaPalette {
  shades: readonly Rgb[]
  crest: Rgb
  breaker: Rgb
}

interface WaveTerm {
  amplitude: number
  xCycles: number
  zCycles: number
  speed: number
  phase: number
  skew: number
}

interface SurfaceGrid {
  columns: number
  rows: number
  stride: number
  xs: Float32Array
  ys: Float32Array
  heights: Float32Array
  shades: Float32Array
}

interface BreakerAnchor {
  u: number
  z: number
  phase: number
  scale: number
}

interface SurfaceRaster {
  canvas: HTMLCanvasElement
  context: CanvasRenderingContext2D | null
  image?: ImageData
  width: number
  height: number
}

export interface TideScene {
  refreshTheme: () => void
  render: (time: number) => void
  resize: (width: number, height: number, dpr: number) => void
}

const TAU = Math.PI * 2
const WORLD_WIDTH = 2.8
const CREST_ROW_RATIOS = [0.14, 0.25, 0.37, 0.49, 0.61, 0.74, 0.88] as const

const WAVE_TERMS: readonly WaveTerm[] = [
  {
    amplitude: 0.48,
    xCycles: 0.42,
    zCycles: 3.1,
    speed: 0.018,
    phase: 0.1,
    skew: 0.42,
  },
  {
    amplitude: 0.25,
    xCycles: 1.35,
    zCycles: 2.45,
    speed: 0.014,
    phase: 1.6,
    skew: -0.36,
  },
  {
    amplitude: 0.15,
    xCycles: 2.6,
    zCycles: 1.85,
    speed: 0.025,
    phase: 0.65,
    skew: 0.25,
  },
  {
    amplitude: 0.075,
    xCycles: 5.2,
    zCycles: 4.3,
    speed: 0.035,
    phase: 2.35,
    skew: -0.2,
  },
  {
    amplitude: 0.03,
    xCycles: 9,
    zCycles: 7,
    speed: 0.046,
    phase: 0.35,
    skew: 0.1,
  },
]

const LIGHT_PALETTE: SeaPalette = {
  shades: [
    [35, 72, 102],
    [49, 89, 121],
    [100, 137, 170],
    [142, 172, 199],
    [184, 209, 223],
    [201, 216, 231],
    [216, 229, 235],
  ],
  crest: [242, 248, 251],
  breaker: [247, 251, 253],
}

const DARK_PALETTE: SeaPalette = {
  shades: [
    [6, 21, 34],
    [10, 34, 53],
    [18, 52, 77],
    [30, 76, 105],
    [50, 101, 127],
    [95, 135, 155],
    [148, 178, 192],
  ],
  crest: [197, 220, 230],
  breaker: [225, 239, 244],
}

const BREAKER_ANCHORS: readonly BreakerAnchor[] = [
  { u: 0.18, z: 0.78, phase: 0.12, scale: 0.94 },
  { u: 0.37, z: 0.9, phase: 0.48, scale: 1.04 },
  { u: 0.57, z: 0.74, phase: 0.8, scale: 0.88 },
  { u: 0.76, z: 0.95, phase: 0.25, scale: 1.06 },
  { u: 0.9, z: 0.82, phase: 0.66, scale: 0.9 },
]

const COLOR_VARIABLES = [
  '--home-tide-slope-1',
  '--home-tide-slope-2',
  '--home-tide-slope-3',
  '--home-tide-slope-4',
  '--home-tide-slope-5',
  '--home-tide-slope-6',
  '--home-tide-slope-7',
] as const

function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(maximum, Math.max(minimum, value))
}

function smoothstep(edge0: number, edge1: number, value: number) {
  const amount = clamp((value - edge0) / (edge1 - edge0), 0, 1)
  return amount * amount * (3 - 2 * amount)
}

function parseColor(value: string): Rgb | undefined {
  const color = value.trim()
  const hexMatch = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(color)
  if (hexMatch) {
    const hex = hexMatch[1]
    if (hex.length === 3) {
      return [
        Number.parseInt(`${hex[0]}${hex[0]}`, 16),
        Number.parseInt(`${hex[1]}${hex[1]}`, 16),
        Number.parseInt(`${hex[2]}${hex[2]}`, 16),
      ]
    }
    return [
      Number.parseInt(hex.slice(0, 2), 16),
      Number.parseInt(hex.slice(2, 4), 16),
      Number.parseInt(hex.slice(4, 6), 16),
    ]
  }

  const rgbMatch =
    /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+[\d.]+)?\s*\)$/i.exec(
      color
    )
  if (!rgbMatch) return undefined

  return [
    Math.round(Number(rgbMatch[1])),
    Math.round(Number(rgbMatch[2])),
    Math.round(Number(rgbMatch[3])),
  ]
}

function mixColor(background: Rgb, foreground: Rgb, amount: number): Rgb {
  return [
    Math.round(background[0] + (foreground[0] - background[0]) * amount),
    Math.round(background[1] + (foreground[1] - background[1]) * amount),
    Math.round(background[2] + (foreground[2] - background[2]) * amount),
  ]
}

function rgbToCss(color: Rgb) {
  return `rgb(${color[0]} ${color[1]} ${color[2]})`
}

function readPalette(canvas: HTMLCanvasElement): SeaPalette {
  const host =
    canvas.closest<HTMLElement>('.home-tidal-hero') ?? canvas.parentElement
  if (!host || typeof window === 'undefined') return LIGHT_PALETTE

  const fallback = host.closest('.dark') ? DARK_PALETTE : LIGHT_PALETTE
  const styles = window.getComputedStyle(host)
  const shades = COLOR_VARIABLES.map((variable, index) => {
    return (
      parseColor(styles.getPropertyValue(variable)) ?? fallback.shades[index]
    )
  })
  const crest =
    parseColor(styles.getPropertyValue('--home-tide-crest')) ?? fallback.crest
  const breaker =
    parseColor(styles.getPropertyValue('--home-tide-breaker')) ??
    fallback.breaker

  return {
    shades,
    crest,
    breaker,
  }
}

function samplePaletteColor(shade: number, palette: SeaPalette): Rgb {
  const scaled = clamp(shade, 0, 1) * (palette.shades.length - 1)
  const lowerIndex = Math.floor(scaled)
  const upperIndex = Math.min(palette.shades.length - 1, lowerIndex + 1)
  return mixColor(
    palette.shades[lowerIndex],
    palette.shades[upperIndex],
    scaled - lowerIndex
  )
}

function buildPaletteLookup(palette: SeaPalette) {
  const lookup = new Uint8ClampedArray(256 * 3)
  for (let index = 0; index < 256; index += 1) {
    const color = samplePaletteColor(index / 255, palette)
    const offset = index * 3
    lookup[offset] = color[0]
    lookup[offset + 1] = color[1]
    lookup[offset + 2] = color[2]
  }
  return lookup
}

function waveProfile(phase: number, skew: number) {
  const angle = phase * TAU
  const asymmetricAngle = angle + skew * Math.sin(angle)
  const asymmetric = Math.sin(asymmetricAngle)
  const crestBase = (asymmetric + 1) * 0.5
  const crest = Math.pow(crestBase, 1.55) * 2 - 1
  const harmonic = Math.sin(angle * 2 + skew) * 0.12
  const sharpness = Math.sin(angle * 3 + skew * 0.6) * 0.045
  return (crest + harmonic + sharpness) / 1.165
}

function sampleWaveHeight(x: number, z: number, time: number) {
  const perspectiveScale = 1.28 - z * 0.52
  const perspectiveX = x * perspectiveScale
  const xWarpAngle = (z * 0.68 - time * 0.008) * TAU + 0.6
  const zWarpAngle = (x * 0.55 + time * 0.006) * TAU + 1.2
  const warpX = perspectiveX + Math.sin(xWarpAngle) * 0.085
  const warpZ = z + Math.sin(zWarpAngle) * 0.032

  let height = 0
  for (const term of WAVE_TERMS) {
    const phase =
      warpX * term.xCycles +
      warpZ * term.zCycles -
      time * term.speed +
      term.phase
    height += term.amplitude * waveProfile(phase, term.skew)
  }

  const envelope =
    0.8 +
    Math.sin((warpX * 0.46 - warpZ * 0.82 + time * 0.007) * TAU + 0.35) * 0.2
  return height * envelope
}

function createSurfaceGrid(width: number): SurfaceGrid {
  const columns = clamp(Math.round(width / 15), 64, 104)
  const rows = TIDE_BAND_COUNT
  const stride = columns + 1
  const vertexCount = stride * (rows + 1)

  return {
    columns,
    rows,
    stride,
    xs: new Float32Array(vertexCount),
    ys: new Float32Array(vertexCount),
    heights: new Float32Array(vertexCount),
    shades: new Float32Array(columns * rows),
  }
}

function sampleSurface(
  grid: SurfaceGrid,
  width: number,
  height: number,
  time: number
) {
  const mobile = width < 640
  const horizon = height * (mobile ? 0.46 : 0.39)
  const bottomOverflow = height * (mobile ? 0.06 : 0.05)
  const depthSpan = height + bottomOverflow - horizon
  const spreadStart = mobile ? 1.06 : 1.04
  const spreadEnd = mobile ? 1.34 : 1.22
  const maximumAmplitude = height * (mobile ? 0.03 : 0.033)

  for (let row = 0; row <= grid.rows; row += 1) {
    const depth = row / grid.rows
    const perspective = Math.pow(depth, 1.55)
    const baseline = horizon + depthSpan * perspective
    const nextPerspective = Math.pow(Math.min(1, depth + 1 / grid.rows), 1.55)
    const rowSpacing = depthSpan * (nextPerspective - perspective)
    const displacementLimit = rowSpacing * (0.62 + depth * 0.18)
    const amplitude = maximumAmplitude * Math.pow(depth, 1.12)
    const spread = spreadStart + (spreadEnd - spreadStart) * depth
    const rowOffset = row * grid.stride

    for (let column = 0; column <= grid.columns; column += 1) {
      const u = column / grid.columns
      const x = (u - 0.5) * WORLD_WIDTH
      const wave = sampleWaveHeight(x, depth, time)
      const displacement = clamp(
        wave * amplitude,
        -displacementLimit,
        displacementLimit
      )
      const index = rowOffset + column

      grid.xs[index] = width / 2 + (u - 0.5) * width * spread
      grid.ys[index] = baseline - displacement
      grid.heights[index] = wave
    }
  }

  const xStep = WORLD_WIDTH / grid.columns
  const zStep = 1 / grid.rows
  for (let row = 0; row < grid.rows; row += 1) {
    const depth = (row + 0.5) / grid.rows
    const topOffset = row * grid.stride
    const bottomOffset = (row + 1) * grid.stride
    for (let column = 0; column < grid.columns; column += 1) {
      const h00 = grid.heights[topOffset + column]
      const h01 = grid.heights[topOffset + column + 1]
      const h10 = grid.heights[bottomOffset + column]
      const h11 = grid.heights[bottomOffset + column + 1]
      const centerHeight = (h00 + h01 + h10 + h11) * 0.25
      const slopeX = (h01 + h11 - h00 - h10) / (2 * xStep)
      const slopeZ = (h10 + h11 - h00 - h01) / (2 * zStep)
      grid.shades[row * grid.columns + column] = surfaceShade(
        centerHeight,
        slopeX,
        slopeZ,
        depth
      )
    }
  }
}

function sampleSurfaceField(
  values: Float32Array,
  columns: number,
  rows: number,
  u: number,
  z: number,
  vertexField: boolean
) {
  const maximumColumn = vertexField ? columns : columns - 1
  const maximumRow = vertexField ? rows : rows - 1
  const stride = vertexField ? columns + 1 : columns
  const columnPosition = clamp(
    vertexField ? u * columns : u * columns - 0.5,
    0,
    maximumColumn
  )
  const rowPosition = clamp(
    vertexField ? z * rows : z * rows - 0.5,
    0,
    maximumRow
  )
  const left = Math.floor(columnPosition)
  const top = Math.floor(rowPosition)
  const right = Math.min(maximumColumn, left + 1)
  const bottom = Math.min(maximumRow, top + 1)
  const amountX = columnPosition - left
  const amountZ = rowPosition - top
  const topValue =
    values[top * stride + left] * (1 - amountX) +
    values[top * stride + right] * amountX
  const bottomValue =
    values[bottom * stride + left] * (1 - amountX) +
    values[bottom * stride + right] * amountX
  return topValue * (1 - amountZ) + bottomValue * amountZ
}

function surfaceShade(
  height: number,
  slopeX: number,
  slopeZ: number,
  depth: number
) {
  const contrast = 0.5 + depth * 0.5
  const faceLight = clamp(slopeX * 0.042 + slopeZ * 0.052, -0.34, 0.34)
  const crestLight = Math.pow(smoothstep(0.38, 0.95, height), 2.2)
  const troughDepth = Math.pow(smoothstep(0.22, 0.85, -height), 1.8)
  const rawShade =
    0.39 +
    (faceLight + height * 0.18) * contrast +
    crestLight * 0.2 -
    troughDepth * 0.08 -
    (depth - 0.5) * 0.06
  return 0.05 + clamp(rawShade, 0, 1) * 0.88
}

function drawSurface(
  context: CanvasRenderingContext2D,
  grid: SurfaceGrid,
  paletteLookup: Uint8ClampedArray,
  raster: SurfaceRaster,
  width: number,
  height: number
) {
  if (
    !raster.context ||
    typeof raster.context.createImageData !== 'function' ||
    typeof raster.context.putImageData !== 'function'
  ) {
    return
  }

  const mobile = width < 640
  const horizon = height * (mobile ? 0.46 : 0.39)
  const bottomOverflow = height * (mobile ? 0.06 : 0.05)
  const depthSpan = height + bottomOverflow - horizon
  const maximumAmplitude = height * (mobile ? 0.03 : 0.033)
  const rasterScale = 1.8
  const rasterWidth = Math.max(96, Math.ceil(width / rasterScale))
  const rasterHeight = Math.max(72, Math.ceil((height - horizon) / rasterScale))

  if (raster.width !== rasterWidth || raster.height !== rasterHeight) {
    raster.width = rasterWidth
    raster.height = rasterHeight
    raster.canvas.width = rasterWidth
    raster.canvas.height = rasterHeight
    raster.image = undefined
  }

  raster.image ??= raster.context.createImageData(rasterWidth, rasterHeight)
  const pixels = raster.image.data
  pixels.fill(0)

  for (let pixelY = 0; pixelY < rasterHeight; pixelY += 1) {
    const screenY =
      horizon + ((pixelY + 0.5) / rasterHeight) * (height - horizon)
    const initialDepth = Math.pow(
      Math.max(0, (screenY - horizon) / depthSpan),
      1 / 1.55
    )

    for (let pixelX = 0; pixelX < rasterWidth; pixelX += 1) {
      const screenX = ((pixelX + 0.5) / rasterWidth) * width
      let depth = clamp(initialDepth, 0, 1)
      const spreadStart = mobile ? 1.06 : 1.04
      const spreadEnd = mobile ? 1.34 : 1.22
      let spread = spreadStart + (spreadEnd - spreadStart) * depth
      let u = 0.5 + (screenX / width - 0.5) / spread

      if (u < 0 || u > 1) continue
      const wave = sampleSurfaceField(
        grid.heights,
        grid.columns,
        grid.rows,
        u,
        depth,
        true
      )
      const amplitude = maximumAmplitude * Math.pow(depth, 1.12)
      const baselineTarget = screenY + wave * amplitude
      depth = clamp(
        Math.pow(Math.max(0, (baselineTarget - horizon) / depthSpan), 1 / 1.55),
        0,
        1
      )
      spread = spreadStart + (spreadEnd - spreadStart) * depth
      u = 0.5 + (screenX / width - 0.5) / spread

      if (u < 0 || u > 1) continue
      const shade = sampleSurfaceField(
        grid.shades,
        grid.columns,
        grid.rows,
        u,
        depth,
        false
      )
      const lookupOffset = Math.round(clamp(shade, 0, 1) * 255) * 3
      const pixelOffset = (pixelY * rasterWidth + pixelX) * 4
      const opacity = Math.min(
        0.97,
        smoothstep(0, 0.9, depth) * 0.92 + depth * 0.05
      )

      pixels[pixelOffset] = paletteLookup[lookupOffset]
      pixels[pixelOffset + 1] = paletteLookup[lookupOffset + 1]
      pixels[pixelOffset + 2] = paletteLookup[lookupOffset + 2]
      pixels[pixelOffset + 3] = Math.round(opacity * 255)
    }
  }

  raster.context.putImageData(raster.image, 0, 0)
  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = 'high'
  context.drawImage(raster.canvas, 0, horizon, width, height - horizon)
}

function drawCrestRow(
  context: CanvasRenderingContext2D,
  grid: SurfaceGrid,
  row: number,
  palette: SeaPalette
) {
  const depth = row / grid.rows
  const rowOffset = row * grid.stride
  const candidates: number[] = []

  for (let column = 3; column < grid.columns - 2; column += 1) {
    const height = grid.heights[rowOffset + column]
    if (height < 0.4) continue
    if (height < grid.heights[rowOffset + column - 1]) continue
    if (height <= grid.heights[rowOffset + column + 1]) continue
    candidates.push(column)
  }

  if (candidates.length === 0) return
  candidates.sort(
    (left, right) =>
      grid.heights[rowOffset + right] - grid.heights[rowOffset + left]
  )

  let maximumCrests = 3
  if (depth < 0.3) maximumCrests = 1
  else if (depth < 0.66) maximumCrests = 2

  const radius = depth < 0.45 ? 2 : 3
  context.strokeStyle = rgbToCss(palette.crest)
  context.lineCap = 'round'
  context.lineJoin = 'round'
  let crestLineWidth = 1.04
  if (depth < 0.34) crestLineWidth = 0.42
  else if (depth < 0.68) crestLineWidth = 0.72

  context.lineWidth = crestLineWidth
  context.globalAlpha = 0.26 + depth * 0.48

  for (const center of candidates.slice(0, maximumCrests)) {
    const start = Math.max(1, center - radius)
    const end = Math.min(grid.columns - 1, center + radius)
    context.beginPath()
    context.moveTo(grid.xs[rowOffset + start], grid.ys[rowOffset + start] - 0.3)
    for (let column = start + 1; column <= end; column += 1) {
      context.lineTo(
        grid.xs[rowOffset + column],
        grid.ys[rowOffset + column] - 0.3
      )
    }
    context.stroke()
  }
}

function drawBreakers(
  context: CanvasRenderingContext2D,
  grid: SurfaceGrid,
  width: number,
  time: number,
  palette: SeaPalette
) {
  const mobileScale = width < 640 ? 0.56 : 0.86

  for (const anchor of BREAKER_ANCHORS) {
    const row = clamp(Math.round(anchor.z * grid.rows), 1, grid.rows - 1)
    const center = Math.round(anchor.u * grid.columns)
    const rowOffset = row * grid.stride
    let peakColumn = clamp(center, 2, grid.columns - 2)

    for (
      let column = Math.max(2, center - 4);
      column <= Math.min(grid.columns - 2, center + 4);
      column += 1
    ) {
      if (
        grid.heights[rowOffset + column] > grid.heights[rowOffset + peakColumn]
      ) {
        peakColumn = column
      }
    }

    const crestHeight = grid.heights[rowOffset + peakColumn]
    const visibility = smoothstep(0.06, 0.52, crestHeight)
    const breathing =
      0.55 + Math.sin((time * 0.012 + anchor.phase) * TAU) * 0.45
    const opacity = (0.16 + visibility * 0.58) * (0.62 + breathing * 0.38)
    const scale = mobileScale * anchor.scale * (0.82 + (row / grid.rows) * 0.24)
    const x = grid.xs[rowOffset + peakColumn]
    const y = grid.ys[rowOffset + peakColumn] + 1.2

    context.strokeStyle = rgbToCss(palette.breaker)
    context.lineCap = 'round'
    context.lineJoin = 'round'
    context.globalAlpha = opacity

    context.lineWidth = 0.96
    context.beginPath()
    context.moveTo(x - 19 * scale, y + 4 * scale)
    context.bezierCurveTo(
      x - 13 * scale,
      y - 4 * scale,
      x - scale,
      y - 9 * scale,
      x + 8 * scale,
      y - 3 * scale
    )
    context.bezierCurveTo(
      x + 13 * scale,
      y + 0.5 * scale,
      x + 18 * scale,
      y + 4 * scale,
      x + 25 * scale,
      y + 3 * scale
    )
    context.stroke()

    context.lineWidth = 0.68
    context.beginPath()
    context.moveTo(x - 9 * scale, y + scale)
    context.bezierCurveTo(
      x - 3 * scale,
      y - 4 * scale,
      x + 4 * scale,
      y - 5 * scale,
      x + 10 * scale,
      y - scale
    )
    context.moveTo(x - 16 * scale, y + 4 * scale)
    context.quadraticCurveTo(
      x - 11 * scale,
      y + scale,
      x - 7 * scale,
      y + 0.5 * scale
    )
    context.stroke()

    context.lineWidth = 0.62
    context.beginPath()
    context.moveTo(x + 15 * scale, y + 0.5 * scale)
    context.lineTo(x + 19 * scale, y - 0.5 * scale)
    context.moveTo(x + 26 * scale, y + 3 * scale)
    context.lineTo(x + 31 * scale, y + 2.5 * scale)
    context.stroke()
  }
}

export function createTideScene(
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D
): TideScene {
  let width = 1
  let height = 1
  let dpr = 1
  let grid = createSurfaceGrid(width)
  let palette = readPalette(canvas)
  let paletteLookup = buildPaletteLookup(palette)
  const rasterCanvas = document.createElement('canvas')
  const raster: SurfaceRaster = {
    canvas: rasterCanvas,
    context: rasterCanvas.getContext('2d'),
    width: 0,
    height: 0,
  }

  return {
    refreshTheme() {
      palette = readPalette(canvas)
      paletteLookup = buildPaletteLookup(palette)
    },
    resize(nextWidth, nextHeight, nextDpr) {
      width = Math.max(1, nextWidth)
      height = Math.max(1, nextHeight)
      dpr = nextDpr
      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
      grid = createSurfaceGrid(width)
      canvas.dataset.tideColumns = String(grid.columns)
    },
    render(time) {
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      context.clearRect(0, 0, width, height)
      sampleSurface(grid, width, height, time)
      drawSurface(context, grid, paletteLookup, raster, width, height)

      const crestRows = new Set(
        CREST_ROW_RATIOS.map((ratio) =>
          clamp(Math.round(ratio * grid.rows), 1, grid.rows - 1)
        )
      )
      for (let row = 0; row < grid.rows; row += 1) {
        if (!crestRows.has(row)) continue
        drawCrestRow(context, grid, row, palette)
      }

      drawBreakers(context, grid, width, time, palette)
      context.globalAlpha = 1
    },
  }
}
