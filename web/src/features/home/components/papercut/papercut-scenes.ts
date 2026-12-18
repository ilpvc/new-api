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

export type PapercutSceneId = 'chat' | 'create' | 'code'

export interface PapercutScene {
  id: PapercutSceneId
  labelKey: string
  route: string
  endpoint: string
  tag: string
  angle: number
}

export const PAPERCUT_SCENES: readonly PapercutScene[] = [
  {
    id: 'chat',
    labelKey: 'Chat',
    route: 'ROUTE 01',
    endpoint: 'POST /v1/chat/completions',
    tag: '话',
    angle: 0,
  },
  {
    id: 'create',
    labelKey: 'Create',
    route: 'ROUTE 02',
    endpoint: 'POST /v1/images/generations',
    tag: '画',
    angle: -120,
  },
  {
    id: 'code',
    labelKey: 'Code',
    route: 'ROUTE 03',
    endpoint: 'POST /v1/responses',
    tag: '码',
    angle: -240,
  },
] as const

export const PYTHON_QUICKSTART = `from openai import OpenAI
client = OpenAI(
    base_url="https://your-domain.example/v1",
    api_key="YOUR_API_KEY",
)
response = client.responses.create(
    model="gpt-4o", input="Hello!")
print(response.output_text)`

export const CURL_QUICKSTART = `curl https://your-domain.example/v1/responses \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"model":"gpt-4o","input":"Hello!"}'`

export function normalizeAngleDelta(delta: number): number {
  return ((delta + 540) % 360) - 180
}

export function nearestEquivalentAngle(target: number, reference: number) {
  return reference + normalizeAngleDelta(target - reference)
}

export function nearestPapercutScene(angle: number): PapercutSceneId {
  let nearest = PAPERCUT_SCENES[0]
  let nearestDistance = Number.POSITIVE_INFINITY

  for (const scene of PAPERCUT_SCENES) {
    const distance = Math.abs(normalizeAngleDelta(angle - scene.angle))
    if (distance < nearestDistance) {
      nearest = scene
      nearestDistance = distance
    }
  }

  return nearest.id
}

export function isPapercutDetent(angle: number): boolean {
  return PAPERCUT_SCENES.some(
    (scene) => Math.abs(normalizeAngleDelta(angle - scene.angle)) < 15
  )
}
