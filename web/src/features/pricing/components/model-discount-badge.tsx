import { useTranslation } from 'react-i18next'

import { Badge } from '@/components/ui/badge'
import { toIntlLocale } from '@/i18n/languages'
import { useSystemConfigStore } from '@/stores/system-config-store'

import { getOfficialDiscount } from '../lib/official-discount'
import type { PricingModel } from '../types'
import type { ModelPriceCellOptions } from './model-price-cell'

export function ModelDiscountBadge(props: {
  model: PricingModel
  options?: ModelPriceCellOptions
}) {
  const { t, i18n } = useTranslation()
  const currency = useSystemConfigStore((state) => state.config.currency)
  const discount = getOfficialDiscount(props.model, currency, props.options)
  if (!discount) return null
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)
  const label = t('{{discount}} / 10', {
    discount: new Intl.NumberFormat(locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(discount.ratio * 10),
  })
  return <Badge variant='secondary'>{label}</Badge>
}
