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
import { getLobeIcon } from '@/lib/lobe-icon'

import { useFallingBalls } from '../hooks/use-falling-balls'

import '@/styles/home-ecosystem.css'

const ECOSYSTEM_ICONS = [
  { icon: 'OpenAI', name: 'OpenAI' },
  { icon: 'Claude.Color', name: 'Claude' },
  { icon: 'Gemini.Color', name: 'Gemini' },
  { icon: 'DeepSeek.Color', name: 'DeepSeek' },
  { icon: 'Qwen.Color', name: 'Qwen' },
  { icon: 'Mistral.Color', name: 'Mistral' },
  { icon: 'ClaudeCode.Color', name: 'Claude Code' },
  { icon: 'Codex.Color', name: 'Codex' },
  { icon: 'Cursor', name: 'Cursor' },
  { icon: 'GithubCopilot', name: 'GitHub Copilot' },
  { icon: 'Perplexity.Color', name: 'Perplexity' },
  { icon: 'Midjourney', name: 'Midjourney' },
] as const

export function HeroEcosystem() {
  const containerRef = useFallingBalls()

  return (
    <div
      ref={containerRef}
      className='home-ecosystem'
      role='img'
      aria-label={ECOSYSTEM_ICONS.map((item) => item.name).join(', ')}
    >
      {ECOSYSTEM_ICONS.map((item) => (
        <div
          key={item.name}
          className='home-ecosystem-ball'
          data-falling-ball
          title={item.name}
          aria-hidden='true'
        >
          {getLobeIcon(item.icon, 28)}
        </div>
      ))}
    </div>
  )
}
