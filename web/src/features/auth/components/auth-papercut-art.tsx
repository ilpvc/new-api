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
const PETAL_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315]
const DOT_ANGLES = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5]

export function AuthPapercutArt() {
  return (
    <svg
      viewBox='0 0 520 520'
      className='h-auto w-full max-w-[430px]'
      fill='none'
      aria-hidden='true'
    >
      <g stroke='var(--pc-ink)' strokeWidth='3' strokeLinejoin='round'>
        {PETAL_ANGLES.map((angle) => (
          <g key={angle} transform={`rotate(${angle} 260 260)`}>
            <path
              d='M260 38C304 93 319 155 260 194C201 155 216 93 260 38Z'
              fill='var(--pc-tomato)'
            />
            <path
              d='M260 80C282 111 286 144 260 166C234 144 238 111 260 80Z'
              fill='var(--pc-paper-deep)'
              stroke='none'
            />
            <circle
              cx='260'
              cy='57'
              r='5'
              fill='var(--pc-paper-light)'
              stroke='none'
            />
          </g>
        ))}
      </g>

      <g fill='var(--pc-mustard)' stroke='var(--pc-ink)' strokeWidth='2.5'>
        {DOT_ANGLES.map((angle) => (
          <g key={angle} transform={`rotate(${angle} 260 260)`}>
            <path d='M260 137L272 149L260 161L248 149Z' />
          </g>
        ))}
      </g>

      <circle
        cx='260'
        cy='260'
        r='112'
        fill='var(--pc-paper-light)'
        stroke='var(--pc-ink)'
        strokeWidth='3'
      />
      <circle
        cx='260'
        cy='260'
        r='93'
        fill='var(--pc-paper-deep)'
        stroke='var(--pc-tomato)'
        strokeWidth='3'
        strokeDasharray='4 7'
      />
      <circle
        cx='260'
        cy='260'
        r='74'
        fill='var(--pc-paper-light)'
        stroke='var(--pc-ink)'
        strokeWidth='3'
      />
      <path
        d='M260 222C241 222 227 236 227 254C227 269 236 281 249 286L239 314H281L271 286C284 281 293 269 293 254C293 236 279 222 260 222Z'
        fill='var(--pc-tomato)'
        stroke='var(--pc-ink)'
        strokeWidth='3'
        strokeLinejoin='round'
      />
      <circle cx='260' cy='253' r='12' fill='var(--pc-paper-light)' />
      <path
        d='M256 262H264L268 298H252L256 262Z'
        fill='var(--pc-paper-light)'
      />
    </svg>
  )
}
