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
const LEFT_NODES = [76, 164, 252]
const RIGHT_NODES = [110, 218]

export function AuthPapercutArt() {
  return (
    <svg
      viewBox='0 0 520 330'
      className='h-auto w-full'
      fill='none'
      aria-hidden='true'
    >
      <g
        stroke='var(--primary)'
        strokeOpacity='0.45'
        strokeWidth='1.5'
        strokeLinecap='square'
        strokeLinejoin='miter'
      >
        <path d='M174 76H198V164H222' />
        <path d='M174 164H222' />
        <path d='M174 252H198V164H222' />
        <path d='M298 164H322V110H350' />
        <path d='M298 164H322V218H350' />
      </g>

      {LEFT_NODES.map((y) => (
        <g key={`model-${y}`}>
          <rect
            x='56'
            y={y - 18}
            width='118'
            height='36'
            fill='var(--card)'
            stroke='var(--border)'
          />
          <rect
            x='67'
            y={y - 7}
            width='14'
            height='14'
            fill='var(--muted)'
            stroke='var(--primary)'
          />
          <rect
            x='92'
            y={y - 6}
            width='52'
            height='4'
            fill='var(--muted-foreground)'
            opacity='0.55'
          />
          <rect
            x='92'
            y={y + 3}
            width='32'
            height='3'
            fill='var(--muted-foreground)'
            opacity='0.3'
          />
        </g>
      ))}

      <rect x='222' y='126' width='76' height='76' fill='var(--primary)' />
      <g
        stroke='var(--background)'
        strokeWidth='2'
        strokeLinecap='square'
        strokeLinejoin='miter'
      >
        <path d='M260 164V142' />
        <path d='M260 164H242V178' />
        <path d='M260 164H278V178' />
      </g>
      <g fill='var(--background)'>
        <rect x='256' y='138' width='8' height='8' />
        <rect x='238' y='174' width='8' height='8' />
        <rect x='274' y='174' width='8' height='8' />
      </g>

      {RIGHT_NODES.map((y) => (
        <g key={`client-${y}`}>
          <rect
            x='350'
            y={y - 18}
            width='116'
            height='36'
            fill='var(--card)'
            stroke='var(--border)'
          />
          <rect
            x='366'
            y={y - 7}
            width='14'
            height='14'
            fill='var(--muted)'
            stroke='var(--primary)'
          />
          <rect
            x='390'
            y={y - 5}
            width='50'
            height='4'
            fill='var(--muted-foreground)'
            opacity='0.55'
          />
          <rect
            x='390'
            y={y + 3}
            width='30'
            height='3'
            fill='var(--muted-foreground)'
            opacity='0.3'
          />
        </g>
      ))}
    </svg>
  )
}
