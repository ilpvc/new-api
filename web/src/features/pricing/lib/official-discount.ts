import type { CurrencyConfig } from '@/stores/system-config-store'

import type { OfficialPrice, PricingModel } from '../types'
import { readTokenTierChain } from './billing-expression/display'
import { compileBillingExpression } from './billing-expression/parser'
import { getDisplayGroupRatio } from './model-helpers'
import { applyRechargeRate } from './price'

export const OFFICIAL_USD_CNY_RATE = 6.7

type ComparablePrice = { unit: 'input' | 'request'; amount: number }

function comparablePrice(
  price: OfficialPrice,
  quotaType?: number
): ComparablePrice | null {
  if (price.billing_mode === 'tiered_expr') {
    if (!price.billing_expr) return null
    const compiled = compileBillingExpression(price.billing_expr)
    if (compiled.status !== 'ready') return null
    const tiers = readTokenTierChain(compiled.ast)
    if (
      !tiers ||
      tiers.length !== 1 ||
      tiers[0].conditions.length ||
      tiers[0].imageCount
    ) {
      return null
    }
    const tier = tiers[0]
    if (tier.billingUnit === 'request' && typeof tier.fixedPrice === 'number') {
      return { unit: 'request', amount: tier.fixedPrice }
    }
    if (typeof tier.prices.p === 'number') {
      return { unit: 'input', amount: tier.prices.p }
    }
    return null
  }
  if (
    quotaType === 1 ||
    (quotaType === undefined && typeof price.model_price === 'number')
  ) {
    return typeof price.model_price === 'number'
      ? { unit: 'request', amount: price.model_price }
      : null
  }
  return typeof price.model_ratio === 'number'
    ? { unit: 'input', amount: price.model_ratio * 2 }
    : null
}

export function getOfficialDiscount(
  model: PricingModel,
  currency: CurrencyConfig,
  options: {
    selectedGroup?: string
    showRechargePrice?: boolean
    priceRate?: number
    usdExchangeRate?: number
  } = {}
) {
  if (currency.quotaDisplayType !== 'CNY' || !model.official_price) return null
  if (
    !model.ordinary_pricing &&
    (model.billing_plugin_variants?.length ||
      Object.keys(model.billing_usage_schema ?? {}).length)
  ) {
    return null
  }
  const current = comparablePrice(model, model.quota_type)
  const official = comparablePrice(model.official_price)
  if (!current || !official || current.unit !== official.unit) return null
  const ratio = getDisplayGroupRatio(model, options.selectedGroup)
  const siteUSD = applyRechargeRate(
    current.amount * ratio,
    options.showRechargePrice ?? false,
    options.priceRate ?? 1,
    options.usdExchangeRate ?? 1
  )
  const siteCNY = siteUSD * currency.usdExchangeRate
  const officialCNY = official.amount * OFFICIAL_USD_CNY_RATE
  if (
    !Number.isFinite(siteCNY) ||
    siteCNY < 0 ||
    !Number.isFinite(officialCNY) ||
    officialCNY <= 0 ||
    siteCNY >= officialCNY
  ) {
    return null
  }
  return {
    unit: current.unit,
    siteCNY,
    officialUSD: official.amount,
    officialCNY,
    ratio: siteCNY / officialCNY,
  }
}
