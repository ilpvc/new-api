import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { api } from '@/lib/http-client'

import { MagpieAuthorize } from '../authorize'

describe('MagpieAuthorize', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('approves the device directly with the browser session', async () => {
    const post = vi
      .spyOn(api, 'post')
      .mockResolvedValue({ data: { success: true } } as never)

    render(<MagpieAuthorize userCode='ABC123DEF456' />)
    await userEvent.click(
      screen.getByRole('button', { name: 'Authorize Magpie' })
    )

    await waitFor(() => {
      expect(post).toHaveBeenCalledWith(
        '/api/magpie/device/approve',
        { user_code: 'ABC123DEF456' },
        { skipErrorHandler: true }
      )
    })
    expect(
      screen.getByText('Authorization complete. You can return to Magpie.')
    ).toBeInTheDocument()
  })
})
