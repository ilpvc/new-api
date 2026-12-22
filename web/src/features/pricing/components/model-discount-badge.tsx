import { useTranslation } from 'react-i18next'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from '@/components/ui/tooltip'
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
  const label =
    discount.ratio === 0
      ? t('Free')
      : t('{{percent}}% of official price', {
          percent: new Intl.NumberFormat(locale, {
            maximumSignificantDigits: 4,
          }).format(discount.ratio * 100),
        })
  const unit =
    discount.unit === 'input'
      ? t('Input price per 1M tokens')
      : t('Price per request')
  const formatPrice = new Intl.NumberFormat(locale, {
    maximumSignificantDigits: 12,
  })
  const site = formatPrice.format(discount.siteCNY)
  const official = formatPrice.format(discount.officialCNY)
  const usd = formatPrice.format(discount.officialUSD)

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              type='button'
              variant='ghost'
              onClick={(event) => event.stopPropagation()}
              className='h-auto shrink-0 p-0'
            />
          }
        >
          <Badge variant='secondary'>
            {discount.unit === 'input' ? `${t('Input')} · ` : ''}
            {label}
          </Badge>
        </TooltipTrigger>
        <TooltipContent className='flex-col items-start'>
          <span>{unit}</span>
          <span>{t('Our price: ¥{{price}}', { price: site })}</span>
          <span>
            {t('Official price: ${{usd}} × 6.7 = ¥{{cny}}', {
              usd,
              cny: official,
            })}
          </span>
          <span>{t('Fixed exchange rate: 1 USD = 6.7 CNY')}</span>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
