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

import type { ModelSettings } from '../types'

export const MAGPIE_AGENT_IDS = [
  'claude',
  'cc-haha',
  'claude-desktop',
  'claude-science',
  'codex',
  'gemini',
  'agy',
  'dim',
  'antigravity',
  'opencode',
  'openchamber',
  'mimocode',
  'deveco',
  'pi',
  'stepcode',
  'mothx',
  'penguin',
  'aside',
  'omo',
  'prime-agent',
  'mu',
  'feynman',
  'goose',
  'cursor',
  'cursor-local',
  'zed',
  'vscode',
  'vscode-insiders',
  'vscodium',
  'zoo-code',
  'copilot-jetbrains',
  'air',
  'air-ide',
  'copilot',
  'copilot-app',
  'crush',
  'dsh',
  'dsh-desktop',
  'ds-bot',
  'reasonix',
  'commandcode',
  'fx',
  'omp',
  'devin',
  'hermes',
  'morph',
  'kimi',
  'qwen',
  'muse',
  'oi',
  'empryo',
  'nanobot',
  'miniq',
  'paimon',
  'ante',
  'astrbot',
  'qwenpaw',
  'openclaw',
  'jcode',
  'vibe',
  'bub',
  'minimax-code',
  'droid',
  'cline',
  'qoder',
  'qoder-cn',
  'grok',
  'kigi',
  'grok-app',
  'zcode',
  'workbuddy',
  'workbuddy-ai',
  'codebuddy',
  'pencil',
  'infinitary',
  'paseo',
  'openpencil',
  'openbot',
  'craft-agents',
  'obsidian',
  'tuanjie-cowork',
  'newmax',
  'popagent',
  'pi-desktop',
  'liveagent',
  'raycast',
  'tinycast',
  'wox',
  'juggler',
  'nextai-translator',
  'deeptutor',
  'kirocrew',
  't3code',
  'orca',
  'openmausbot',
  'avibe',
  'kun',
  'nowledge-mem',
  'hanako',
  'atomcode',
  'open-code-review',
  'snow',
  'alma',
  'shelley',
  'cindy',
  'aionui',
  'cherrystudio',
  'lody',
] as const

export type MagpieAgentId = (typeof MAGPIE_AGENT_IDS)[number]

const magpieAgentIdSet = new Set<string>(MAGPIE_AGENT_IDS)

export const COMMON_MAGPIE_AGENT_IDS: readonly MagpieAgentId[] = [
  'claude',
  'codex',
  'gemini',
  'opencode',
  'kimi',
  'qwen',
  'minimax-code',
  'dsh',
  'grok',
  'mimocode',
]

const AGENT_LABELS: Partial<Record<MagpieAgentId, string>> = {
  claude: 'Claude Code',
  codex: 'Codex',
  gemini: 'Gemini CLI',
  opencode: 'OpenCode',
  kimi: 'Kimi',
  qwen: 'Qwen',
  'minimax-code': 'MiniMax Code',
  dsh: 'DeepSeek Harness',
  grok: 'Grok',
  mimocode: 'MiMo Code',
}

export function isMagpieAgentId(value: string): value is MagpieAgentId {
  return magpieAgentIdSet.has(value)
}

export function getMagpieAgentLabel(agentId: string): string {
  if (isMagpieAgentId(agentId) && AGENT_LABELS[agentId]) {
    return AGENT_LABELS[agentId]
  }
  return agentId
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export function resolveModelSettings(
  settings: ModelSettings,
  options?: Array<{ key: string; value: string }>
): ModelSettings {
  const resolved: Record<string, unknown> = { ...settings }
  for (const option of options ?? []) {
    if (isMagpieAgentId(option.key) && option.value.trim()) {
      resolved[option.key] = option.value.trim()
    }
  }
  return resolved as ModelSettings
}
