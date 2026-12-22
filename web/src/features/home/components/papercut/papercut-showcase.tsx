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
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import {
  PAPERCUT_SCENES,
  PYTHON_QUICKSTART,
  type PapercutSceneId,
} from './papercut-scenes'

interface PapercutShowcaseProps {
  activeScene: PapercutSceneId
  onActiveSceneChange: (scene: PapercutSceneId) => void
  baseUrl?: string
}

const REQUEST_EXAMPLES: Record<PapercutSceneId, string> = {
  chat: [
    'curl https://api.example.com/v1/chat/completions \\',
    '  -H "Authorization: Bearer $NEW_API_KEY" \\',
    '  -H "Content-Type: application/json" \\',
    `  -d '{"model":"gpt-4o","messages":[{"role":"user","content":"Hello"}]}'`,
  ].join('\n'),
  create: [
    'curl https://api.example.com/v1/images/generations \\',
    '  -H "Authorization: Bearer $NEW_API_KEY" \\',
    '  -H "Content-Type: application/json" \\',
    `  -d '{"model":"dall-e-3","prompt":"A paper lantern"}'`,
  ].join('\n'),
  code: PYTHON_QUICKSTART,
}

export function PapercutShowcase(props: PapercutShowcaseProps) {
  const { t } = useTranslation()
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const fallbackBaseUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/v1`
      : 'https://api.example.com/v1'
  const resolvedBaseUrl = props.baseUrl ?? fallbackBaseUrl

  const buildExample = (sceneId: PapercutSceneId) =>
    REQUEST_EXAMPLES[sceneId]
      .replaceAll('https://api.example.com/v1', resolvedBaseUrl)
      .replaceAll('https://your-domain.example/v1', resolvedBaseUrl)

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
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
    props.onActiveSceneChange(PAPERCUT_SCENES[nextIndex].id)
  }

  return (
    <section
      aria-label={t('Code samples')}
      className='pc-home-showcase border-border border-t-primary bg-card w-full overflow-hidden border border-t-2 text-left'
    >
      <Tabs
        value={props.activeScene}
        onValueChange={(value) => {
          const selectedScene = PAPERCUT_SCENES.find(
            (scene) => scene.id === value
          )
          if (selectedScene) props.onActiveSceneChange(selectedScene.id)
        }}
        className='gap-0'
      >
        <div className='border-border flex flex-col gap-1 border-b px-4 pt-2 sm:flex-row sm:items-center sm:justify-between sm:px-5'>
          <span className='text-muted-foreground font-mono text-[10px] font-medium tracking-[0.12em] uppercase'>
            {t('API Requests')}
          </span>
          <TabsList
            variant='line'
            aria-label={t('Code samples')}
            className='h-auto gap-5 bg-transparent p-0 sm:gap-6'
          >
            {PAPERCUT_SCENES.map((scene, index) => (
              <TabsTrigger
                key={scene.id}
                ref={(element) => {
                  tabRefs.current[index] = element
                }}
                value={scene.id}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className='h-9 flex-none px-0.5 text-[13px]'
              >
                {t(scene.labelKey)}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {PAPERCUT_SCENES.map((scene) => {
          const sceneExample = buildExample(scene.id)

          return (
            <TabsContent
              key={scene.id}
              value={scene.id}
              id={`papercut-scene-panel-${scene.id}`}
              aria-label={t(scene.labelKey)}
              className='bg-muted/30'
            >
              <div className='border-border/70 flex items-center justify-between gap-3 border-b px-4 py-2.5 sm:px-5'>
                <code className='text-muted-foreground min-w-0 truncate font-mono text-[11px]'>
                  {scene.endpoint}
                </code>
                <CopyButton
                  value={sceneExample}
                  variant='ghost'
                  size='sm'
                  aria-label={t('Copy')}
                  className='size-8 shrink-0'
                  iconClassName='size-3.5'
                />
              </div>
              <pre
                className='text-foreground/80 max-h-[220px] overflow-auto px-4 py-4 font-mono text-[11px] leading-[1.75] whitespace-pre sm:px-5 sm:text-xs'
                tabIndex={0}
              >
                <code>{sceneExample}</code>
              </pre>
            </TabsContent>
          )
        })}
      </Tabs>
    </section>
  )
}
