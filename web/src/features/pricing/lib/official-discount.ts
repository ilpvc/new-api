import type { CurrencyConfig } from '@/stores/system-config-store'

import type { OfficialPrice, PricingModel } from '../types'
import {
  readTimeTokenPricing,
  readTokenTierChain,
} from './billing-expression/display'
import { compileBillingExpression } from './billing-expression/parser'
import { getDisplayGroupRatio } from './model-helpers'
import { applyRechargeRate } from './price'

export const OFFICIAL_USD_CNY_RATE = 6.7

type ComparablePrice = {
  unit: 'input' | 'request'
  amount: number
  tiers?: { conditions: string; amount: number }[]
  highestTier?: number
}

function comparablePrice(
  price: OfficialPrice,
  quotaType?: number,
  requireSinglePrice = false
): ComparablePrice | null {
  if (price.billing_mode === 'tiered_expr') {
    if (!price.billing_expr) return null
    const compiled = compileBillingExpression(price.billing_expr)
    if (compiled.status !== 'ready') return null
    let pricing = compiled.ast
    let multiplier = 1
    let hasVariableMultiplier = false
    while (pricing.kind === 'binary' && pricing.operator === '*') {
      const { left, right } = pricing
      const leftRule = compiled.requestRules.find((rule) => rule.node === left)
      const rightRule = compiled.requestRules.find(
        (rule) => rule.node === right
      )
      const rule = leftRule ?? rightRule
      if (!rule || rule.multiplier < 0) return null
      // Separate rules may constrain each other, so their extrema cannot be
      // assumed to occur together.
      if (
        rule.multiplier !== 1 &&
        (hasVariableMultiplier || requireSinglePrice)
      ) {
        return null
      }
      if (rule.multiplier !== 1) hasVariableMultiplier = true
      multiplier *= Math.max(1, rule.multiplier)
      pricing = leftRule ? right : left
    }
    const tiers =
      readTokenTierChain(pricing) ??
      readTimeTokenPricing(compiled.source.slice(pricing.start, pricing.end))
        ?.tiers
    if (!tiers?.length || tiers.some((tier) => tier.imageCount)) return null
    const prices: ComparablePrice[] = []
    for (const tier of tiers) {
      if (
        tier.billingUnit === 'request' &&
        typeof tier.fixedPrice === 'number'
      ) {
        prices.push({ unit: 'request', amount: tier.fixedPrice })
      } else if (
        tier.billingUnit !== 'request' &&
        typeof tier.prices.p === 'number'
      ) {
        prices.push({ unit: 'input', amount: tier.prices.p })
      } else {
        return null
      }
    }
    if (prices.some((item) => item.unit !== prices[0].unit)) return null
    const differentPrices = prices.some(
      (item) => item.amount !== prices[0].amount
    )
    if (differentPrices && hasVariableMultiplier) {
      return null
    }
    const highestTier = prices.findIndex(
      (item) => item.amount === Math.max(...prices.map((price) => price.amount))
    )
    return {
      unit: prices[0].unit,
      amount: prices[highestTier].amount * multiplier,
      tiers: tiers.map((tier, index) => ({
        conditions: tier.conditionText ?? JSON.stringify(tier.conditions),
        amount: prices[index].amount * multiplier,
      })),
      highestTier,
    }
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
  const official = comparablePrice(model.official_price, undefined, true)
  if (!current || !official || current.unit !== official.unit) return null
  if (
    official.tiers &&
    official.tiers.some((tier) => tier.amount !== official.tiers?.[0].amount)
  ) {
    const officialTiers = official.tiers
    if (
      !current.tiers ||
      current.highestTier === undefined ||
      current.tiers.length !== officialTiers.length ||
      current.tiers.some(
        (tier, index) => tier.conditions !== officialTiers[index].conditions
      )
    ) {
      return null
    }
    official.amount = Math.min(
      ...current.tiers.flatMap((tier, index) =>
        tier.amount === current.amount ? [officialTiers[index].amount] : []
      )
    )
  }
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
