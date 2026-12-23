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
import { useQuery } from '@tanstack/react-query'
import { Plus, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { MultiSelect } from '@/components/multi-select'
import { Button } from '@/components/ui/button'
import { Combobox } from '@/components/ui/combobox'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from '@/components/ui/form'
import { Separator } from '@/components/ui/separator'
import { getEnabledModels } from '@/features/channels/api'
import { requireServerSuccess } from '@/lib/server-error-message'

import { SettingsForm } from '../components/settings-form-layout'
import { SettingsPageFormActions } from '../components/settings-page-context'
import { SettingsSection } from '../components/settings-section'
import { useUpdateOption } from '../hooks/use-update-option'
import {
  COMMON_MAGPIE_AGENT_IDS,
  MAGPIE_AGENT_IDS,
  getMagpieAgentLabel,
} from './magpie-agent-defaults'

type AjampieDefaultModelsSectionProps = {
  defaultValues: Record<string, unknown>
}

function normalizeModelList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return normalizeModelListItems(value)
  }
  if (typeof value !== 'string') return []

  const trimmed = value.trim()
  if (!trimmed) return []
  try {
    const parsed: unknown = JSON.parse(trimmed)
    if (Array.isArray(parsed)) {
      return normalizeModelListItems(parsed)
    }
  } catch {
    return [trimmed]
  }
  return [trimmed]
}

function normalizeModelListItems(values: unknown[]): string[] {
  const models: string[] = []
  const seen = new Set<string>()
  for (const value of values) {
    if (typeof value !== 'string') continue
    const model = value.trim()
    if (!model || seen.has(model)) continue
    seen.add(model)
    models.push(model)
  }
  return models
}

function normalizeAgentDefaults(
  values: Record<string, unknown>
): Record<string, string[]> {
  return Object.fromEntries(
    MAGPIE_AGENT_IDS.map((agent) => {
      return [agent, normalizeModelList(values[agent])]
    })
  )
}

export function AjampieDefaultModelsSection(
  props: AjampieDefaultModelsSectionProps
) {
  const { t } = useTranslation()
  const updateOption = useUpdateOption()
  const [agentToAdd, setAgentToAdd] = useState('')
  const [addedAgents, setAddedAgents] = useState<string[]>([])

  const savedValues = useMemo(
    () => normalizeAgentDefaults(props.defaultValues),
    [props.defaultValues]
  )
  const form = useForm<Record<string, string[]>>({
    defaultValues: savedValues,
  })

  useEffect(() => {
    form.reset(savedValues)
  }, [form, savedValues])

  const enabledModelsQuery = useQuery({
    queryKey: ['enabled-models'],
    queryFn: async () => requireServerSuccess(await getEnabledModels()),
    staleTime: 5 * 60 * 1000,
  })
  const modelOptions = useMemo(
    () =>
      [...(enabledModelsQuery.data?.data ?? [])]
        .sort((left, right) => left.localeCompare(right))
        .map((model) => ({ value: model, label: model })),
    [enabledModelsQuery.data?.data]
  )

  const configuredAdditionalAgents = useMemo(
    () =>
      MAGPIE_AGENT_IDS.filter(
        (agent) =>
          !COMMON_MAGPIE_AGENT_IDS.includes(agent) &&
          savedValues[agent]?.length > 0
      ),
    [savedValues]
  )
  const visibleAdditionalAgents = useMemo(() => {
    const visible = new Set([...configuredAdditionalAgents, ...addedAgents])
    return MAGPIE_AGENT_IDS.filter((agent) => visible.has(agent))
  }, [addedAgents, configuredAdditionalAgents])
  const availableAgentOptions = useMemo(() => {
    const visible = new Set([
      ...COMMON_MAGPIE_AGENT_IDS,
      ...visibleAdditionalAgents,
    ])
    return MAGPIE_AGENT_IDS.filter((agent) => !visible.has(agent)).map(
      (agent) => ({
        value: agent,
        label: getMagpieAgentLabel(agent),
        description: agent,
      })
    )
  }, [visibleAdditionalAgents])

  async function onSubmit(values: Record<string, string[]>) {
    const normalizedValues = normalizeAgentDefaults(values)
    const updates = MAGPIE_AGENT_IDS.flatMap((agent) => {
      const next = normalizedValues[agent] ?? []
      const current = savedValues[agent] ?? []
      if (JSON.stringify(next) === JSON.stringify(current)) return []
      return [{ key: agent, value: JSON.stringify(next) }]
    })

    if (updates.length === 0) {
      toast.info(t('No changes to save'))
      return
    }

    for (const update of updates) {
      await updateOption.mutateAsync(update)
    }

    form.reset(normalizedValues)
    setAddedAgents((current) =>
      current.filter((agent) => (normalizedValues[agent]?.length ?? 0) > 0)
    )
  }

  function renderAgentField(agent: string) {
    const label = getMagpieAgentLabel(agent)
    return (
      <FormField
        key={agent}
        control={form.control}
        name={agent}
        render={({ field }) => (
          <FormItem>
            <div className='flex items-center justify-between gap-2'>
              <FormLabel>{label}</FormLabel>
              <code className='text-muted-foreground font-mono text-xs'>
                {agent}
              </code>
            </div>
            <div className='flex min-w-0 items-center gap-2'>
              <FormControl>
                <MultiSelect
                  options={modelOptions}
                  selected={field.value ?? []}
                  onChange={field.onChange}
                  allowCreate
                  placeholder={t('Select or enter default enabled models')}
                  createLabel='Add custom model "{{value}}"'
                  emptyText={t('No matching items')}
                  aria-label={t('{{agent}} default enabled models', {
                    agent: label,
                  })}
                />
              </FormControl>
              {field.value?.length ? (
                <Button
                  type='button'
                  variant='ghost'
                  size='icon'
                  className='shrink-0'
                  aria-label={t('Clear {{agent}} default enabled models', {
                    agent: label,
                  })}
                  onClick={() => field.onChange([])}
                >
                  <X aria-hidden='true' />
                </Button>
              ) : null}
            </div>
          </FormItem>
        )}
      />
    )
  }

  return (
    <SettingsSection title={t('Ajampie Default Enabled Models')}>
      <Form {...form}>
        <SettingsForm onSubmit={form.handleSubmit(onSubmit)} autoComplete='off'>
          <SettingsPageFormActions
            onSave={form.handleSubmit(onSubmit)}
            isSaving={updateOption.isPending}
          />
          <p className='text-muted-foreground text-sm'>
            {t(
              'Choose the models Ajampie enables by default when a user enables each agent. The client matches these model names against the models available on that computer. Leave a list empty to skip automatic selection.'
            )}
          </p>
          <p className='text-muted-foreground text-sm'>
            {t(
              'When the client matches the list against its available models, the first match becomes the main model and later matches fill additional model slots in list order.'
            )}
          </p>
          <div className='grid gap-4 md:grid-cols-2'>
            {COMMON_MAGPIE_AGENT_IDS.map(renderAgentField)}
          </div>
          {visibleAdditionalAgents.length > 0 ? (
            <>
              <Separator />
              <div className='space-y-4'>
                <h3 className='text-sm font-semibold'>
                  {t('Additional Agents')}
                </h3>
                <div className='grid gap-4 md:grid-cols-2'>
                  {visibleAdditionalAgents.map(renderAgentField)}
                </div>
              </div>
            </>
          ) : null}
          <Separator />
          <div className='space-y-3'>
            <div>
              <h3 className='text-sm font-semibold'>
                {t('Add another agent')}
              </h3>
              <p className='text-muted-foreground text-sm'>
                {t(
                  'Choose another Magpie agent ID to configure its Ajampie default enabled models.'
                )}
              </p>
            </div>
            <div className='flex max-w-xl items-center gap-2'>
              <Combobox
                options={availableAgentOptions}
                value={agentToAdd}
                onValueChange={(value) => setAgentToAdd(value ?? '')}
                openOnFocus
                searchPlaceholder={t('Choose an Agent to configure')}
                emptyText={t('No matching items')}
                aria-label={t('Choose an Agent to configure')}
                className='min-w-0 flex-1'
              />
              <Button
                type='button'
                variant='outline'
                disabled={!agentToAdd}
                onClick={() => {
                  if (!agentToAdd) return
                  setAddedAgents((current) => [...current, agentToAdd])
                  form.setValue(agentToAdd, [], { shouldDirty: true })
                  setAgentToAdd('')
                }}
              >
                <Plus aria-hidden='true' />
                {t('Add agent')}
              </Button>
            </div>
          </div>
        </SettingsForm>
      </Form>
    </SettingsSection>
  )
}
