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
import { render, screen, waitFor } from '@testing-library/react'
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
    claude: 'claude-opus-5-5',
    cursor: 'claude-sonnet-5-5',
  })

  expect(
    screen.getByRole('combobox', { name: 'Claude Code default model' })
  ).toHaveValue('claude-opus-5-5')
  expect(
    screen.getByRole('combobox', { name: 'Codex default model' })
  ).toHaveValue('')
  expect(screen.getByText('Additional Agents')).toBeVisible()
  expect(
    screen.getByRole('combobox', { name: 'Cursor default model' })
  ).toHaveValue('claude-sonnet-5-5')
})

test('saves changed agents and clears removed defaults', async () => {
  const user = userEvent.setup()
  renderSettings({
    claude: 'claude-opus-5-5',
    codex: 'gpt-6.3-astra',
  })

  const claude = screen.getByRole('combobox', {
    name: 'Claude Code default model',
  })
  await user.clear(claude)
  await user.type(claude, 'claude-sonnet-5-5')
  await user.click(
    screen.getByRole('button', { name: 'Clear Codex default model' })
  )
  await user.click(screen.getByRole('button', { name: 'Save Changes' }))

  await waitFor(() => expect(api.put).toHaveBeenCalledTimes(2))
  expect(api.put).toHaveBeenNthCalledWith(1, '/api/option/', {
    key: 'claude',
    value: 'claude-sonnet-5-5',
  })
  expect(api.put).toHaveBeenNthCalledWith(2, '/api/option/', {
    key: 'codex',
    value: '',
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
    name: 'Cursor default model',
  })
  await user.type(model, 'cursor-custom-model')
  await user.click(screen.getByRole('button', { name: 'Save Changes' }))

  await waitFor(() =>
    expect(api.put).toHaveBeenCalledWith('/api/option/', {
      key: 'cursor',
      value: 'cursor-custom-model',
    })
  )
})
