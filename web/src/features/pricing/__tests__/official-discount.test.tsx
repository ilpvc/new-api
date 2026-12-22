import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import {
  DEFAULT_CURRENCY_CONFIG,
  useSystemConfigStore,
} from '@/stores/system-config-store'

import { ModelDiscountBadge } from '../components/model-discount-badge'
import { getOfficialDiscount } from '../lib/official-discount'
import type { PricingModel } from '../types'

const currency = {
  ...DEFAULT_CURRENCY_CONFIG,
  quotaDisplayType: 'CNY' as const,
  usdExchangeRate: 7,
}
const model: PricingModel = {
  id: 1,
  model_name: 'example',
  quota_type: 0,
  model_ratio: 0.5,
  completion_ratio: 1,
  enable_groups: ['default', 'premium'],
  group_ratio: { default: 1, premium: 2 },
  official_price: { model_ratio: 1 },
}

describe('official pricing comparison', () => {
  it('compares the displayed CNY price with official USD at the fixed 6.7 rate', () => {
    const result = getOfficialDiscount(model, currency)
    expect(result?.siteCNY).toBe(7)
    expect(result?.officialCNY).toBe(13.4)
    expect(result?.ratio).toBeCloseTo(7 / 13.4)
  })
  it('uses the selected group and hides prices that are not discounted', () => {
    expect(
      getOfficialDiscount(model, currency, { selectedGroup: 'premium' })
    ).toBeNull()
  })
  it('compares fixed request prices and handles free prices', () => {
    const result = getOfficialDiscount(
      {
        ...model,
        quota_type: 1,
        model_price: 0,
        official_price: { model_price: 1 },
      },
      currency
    )
    expect(result?.unit).toBe('request')
    expect(result?.ratio).toBe(0)
  })
  it('supports unconditional token expressions without guessing tiered pricing', () => {
    const priced = {
      ...model,
      billing_mode: 'tiered_expr',
      billing_expr: 'tier("default", p * 1 + c * 2)',
    }
    expect(getOfficialDiscount(priced, currency)?.ratio).toBeCloseTo(7 / 13.4)
    expect(
      getOfficialDiscount(
        {
          ...priced,
          billing_expr: 'p > 10 ? tier("high", p * 2) : tier("low", p * 1)',
        },
        currency
      )
    ).toBeNull()
  })
  it('does not compare missing prices, incompatible units, plugins or non-CNY displays', () => {
    expect(
      getOfficialDiscount({ ...model, official_price: undefined }, currency)
    ).toBeNull()
    expect(
      getOfficialDiscount(
        { ...model, official_price: { model_price: 1 } },
        currency
      )
    ).toBeNull()
    expect(
      getOfficialDiscount(
        { ...model, billing_usage_schema: { seconds: { unit: 'second' } } },
        currency
      )
    ).toBeNull()
    expect(
      getOfficialDiscount(model, { ...currency, quotaDisplayType: 'USD' })
    ).toBeNull()
    expect(
      getOfficialDiscount(
        { ...model, official_price: { model_ratio: 0 } },
        currency
      )
    ).toBeNull()
  })
})

describe('discount badge', () => {
  const original = useSystemConfigStore.getState().config.currency
  afterEach(() =>
    useSystemConfigStore.setState((state) => ({
      config: { ...state.config, currency: original },
    }))
  )

  it('shows the fixed conversion and both prices on keyboard focus', async () => {
    useSystemConfigStore.setState((state) => ({
      config: { ...state.config, currency },
    }))
    const user = userEvent.setup()
    render(<ModelDiscountBadge model={model} />)
    await user.tab()
    expect(screen.getByRole('button')).toHaveFocus()
    expect(
      await screen.findByText('Fixed exchange rate: 1 USD = 6.7 CNY')
    ).toBeVisible()
    expect(screen.getByText('Official price: $2 × 6.7 = ¥13.4')).toBeVisible()
    expect(screen.getByText('Our price: ¥7')).toBeVisible()
  })

  it('does not round tiny nonzero prices and discounts to zero', async () => {
    useSystemConfigStore.setState((state) => ({
      config: { ...state.config, currency },
    }))
    const user = userEvent.setup()
    render(<ModelDiscountBadge model={{ ...model, model_ratio: 1e-10 }} />)
    expect(screen.getByRole('button')).not.toHaveTextContent('0%')
    await user.tab()
    expect(await screen.findByText('Our price: ¥0.0000000014')).toBeVisible()
  })
})
