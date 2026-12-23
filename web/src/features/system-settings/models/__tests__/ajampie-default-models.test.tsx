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
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { api } from '@/lib/api'

import { SettingsPageProvider } from '../../components/settings-page-context'
import { AjampieDefaultModelsSection } from '../ajampie-default-models-section'

function Fixture(props: { defaultValues: Record<string, string> }) {
  const [actionsContainer, setActionsContainer] =
    useState<HTMLDivElement | null>(null)
  return (
    <>
      <div ref={setActionsContainer} />
      <SettingsPageProvider actionsContainer={actionsContainer}>
        <AjampieDefaultModelsSection defaultValues={props.defaultValues} />
      </SettingsPageProvider>
    </>
  )
}

function renderSettings(defaultValues: Record<string, string>) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
  render(
    <QueryClientProvider client={client}>
      <Fixture defaultValues={defaultValues} />
    </QueryClientProvider>
  )
}

beforeEach(() => {
  vi.spyOn(api, 'get').mockResolvedValue({
    data: {
      success: true,
      message: '',
      data: ['claude-opus-5-5', 'gpt-6.3-astra'],
    },
  })
  vi.spyOn(api, 'put').mockResolvedValue({
    data: { success: true, message: '' },
  })
})

afterEach(() => vi.restoreAllMocks())

test('shows common and already configured additional agents', () => {
  renderSettings({
    claude: '["claude-opus-5-5","claude-sonnet-5-5"]',
    cursor: 'claude-sonnet-5-5',
  })

  const claude = screen.getByRole('combobox', {
    name: 'Claude Code default enabled models',
  })
  const claudeItem = within(
    claude.closest('[data-slot="form-item"]') as HTMLElement
  )
  expect(claudeItem.getByText('claude-opus-5-5')).toBeVisible()
  expect(claudeItem.getByText('claude-sonnet-5-5')).toBeVisible()
  expect(
    screen.getByRole('combobox', { name: 'Codex default enabled models' })
  ).toHaveValue('')
  expect(screen.getByText('Additional Agents')).toBeVisible()
  const cursor = screen.getByRole('combobox', {
    name: 'Cursor default enabled models',
  })
  expect(
    within(cursor.closest('[data-slot="form-item"]') as HTMLElement).getByText(
      'claude-sonnet-5-5'
    )
  ).toBeVisible()
})

test('saves changed agents and clears removed defaults', async () => {
  const user = userEvent.setup()
  renderSettings({
    claude: '["claude-opus-5-5","claude-sonnet-5-5"]',
    codex: '["gpt-6.3-astra","gpt-6.3-luna"]',
  })

  const claude = screen.getByRole('combobox', {
    name: 'Claude Code default enabled models',
  })
  await user.click(claude)
  await user.type(claude, 'claude-haiku-5-5')
  await user.keyboard('{Enter}')
  await user.click(
    screen.getByRole('button', {
      name: 'Clear Codex default enabled models',
    })
  )
  await user.click(screen.getByRole('button', { name: 'Save Changes' }))

  await waitFor(() => expect(api.put).toHaveBeenCalledTimes(2))
  expect(api.put).toHaveBeenNthCalledWith(1, '/api/option/', {
    key: 'claude',
    value: '["claude-opus-5-5","claude-sonnet-5-5","claude-haiku-5-5"]',
  })
  expect(api.put).toHaveBeenNthCalledWith(2, '/api/option/', {
    key: 'codex',
    value: '[]',
  })
})

test('adds another canonical agent and accepts a custom model ID', async () => {
  const user = userEvent.setup()
  renderSettings({})

  const agentChooser = screen.getByRole('combobox', {
    name: 'Choose an Agent to configure',
  })
  await user.click(agentChooser)
  await user.type(agentChooser, 'cursor')
  await user.click(screen.getByRole('option', { name: /^Cursorcursor$/ }))
  await user.click(screen.getByRole('button', { name: 'Add agent' }))

  const model = screen.getByRole('combobox', {
    name: 'Cursor default enabled models',
  })
  await user.type(model, 'cursor-custom-model')
  await user.keyboard('{Enter}')
  await user.click(screen.getByRole('button', { name: 'Save Changes' }))

  await waitFor(() =>
    expect(api.put).toHaveBeenCalledWith('/api/option/', {
      key: 'cursor',
      value: '["cursor-custom-model"]',
    })
  )
})

test('normalizes legacy single values and removes duplicate model IDs', () => {
  renderSettings({
    claude: 'claude-opus-5-5',
    codex: '["gpt-6.3-astra","gpt-6.3-astra"," "]',
  })

  const claude = screen.getByRole('combobox', {
    name: 'Claude Code default enabled models',
  })
  const codex = screen.getByRole('combobox', {
    name: 'Codex default enabled models',
  })
  const claudeItem = within(
    claude.closest('[data-slot="form-item"]') as HTMLElement
  )
  const codexItem = within(
    codex.closest('[data-slot="form-item"]') as HTMLElement
  )

  expect(claudeItem.getAllByText('claude-opus-5-5')).toHaveLength(1)
  expect(codexItem.getAllByText('gpt-6.3-astra')).toHaveLength(1)
})
