import { render, screen } from '@testing-library/react'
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
  it('uses the highest comparable price across expression tiers', () => {
    const priced = {
      ...model,
      billing_mode: 'tiered_expr',
      billing_expr: 'tier("default", p * 1 + c * 2)',
    }
    expect(getOfficialDiscount(priced, currency)?.ratio).toBeCloseTo(7 / 13.4)
    const tiered = {
      ...priced,
      billing_expr: 'len > 200000 ? tier("high", p * 1.2) : tier("low", p * 1)',
    }
    expect(getOfficialDiscount(tiered, currency)?.siteCNY).toBeCloseTo(8.4)
    const timed = {
      ...priced,
      billing_expr:
        'hour("Asia/Shanghai") >= 18 ? tier("peak", p * 1.2) : tier("offpeak", p * 0.6)',
    }
    expect(getOfficialDiscount(timed, currency)?.siteCNY).toBeCloseTo(8.4)
    expect(
      getOfficialDiscount({ ...model, official_price: timed }, currency)
    ).toBeNull()
    expect(
      getOfficialDiscount(
        {
          ...priced,
          billing_expr:
            '(tier("base", p * 0.5)) * (hour("Asia/Shanghai") >= 18 ? 2 : 1)',
        },
        currency
      )?.siteCNY
    ).toBe(7)
    expect(
      getOfficialDiscount(
        {
          ...priced,
          billing_expr:
            '(tier("base", p * 0.2)) * (hour("UTC") < 12 ? 2 : 1) * (hour("UTC") >= 12 ? 3 : 1)',
        },
        currency
      )
    ).toBeNull()
    expect(
      getOfficialDiscount(
        {
          ...priced,
          billing_expr:
            'len > 10 ? tier("request", fixed(1)) : tier("token", p * 1)',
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

  it('shows only the discount to two decimal places', () => {
    useSystemConfigStore.setState((state) => ({
      config: { ...state.config, currency },
    }))
    render(<ModelDiscountBadge model={model} />)
    expect(screen.getByText('5.22 / 10')).toBeVisible()
  })

  it('rounds tiny discounts to two decimal places', () => {
    useSystemConfigStore.setState((state) => ({
      config: { ...state.config, currency },
    }))
    render(<ModelDiscountBadge model={{ ...model, model_ratio: 1e-10 }} />)
    expect(screen.getByText('0.00 / 10')).toBeVisible()
  })
})
