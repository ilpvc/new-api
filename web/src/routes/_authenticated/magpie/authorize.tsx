import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  SecureVerificationDialog,
  useSecureVerification,
} from '@/features/auth/secure-verification'
import { handleServerError } from '@/lib/handle-server-error'
import { api } from '@/lib/http-client'
import { requireServerSuccess } from '@/lib/server-error-message'

export const Route = createFileRoute('/_authenticated/magpie/authorize')({
  validateSearch: z.object({ user_code: z.string().optional() }),
  component: MagpieAuthorize,
})

function MagpieAuthorize() {
  const { t } = useTranslation()
  const { user_code: userCode = '' } = Route.useSearch()
  const verification = useSecureVerification()
  const [pending, setPending] = useState(false)
  const [approved, setApproved] = useState(false)

  async function approve() {
    setPending(true)
    try {
      const proof = await verification.requestVerification({
        scope: 'magpie.device.approve',
        context: { user_code: userCode },
        title: t('Authorize Magpie'),
      })
      if (!proof) return
      const response = await api.post(
        '/api/magpie/device/approve',
        { user_code: userCode },
        {
          headers: { 'X-Security-Proof': proof.proof_token },
          skipErrorHandler: true,
        }
      )
      requireServerSuccess(response.data)
      setApproved(true)
    } catch (error) {
      handleServerError(error)
    } finally {
      setPending(false)
    }
  }

  return (
    <main className='mx-auto flex w-full max-w-xl items-center p-6'>
      <Card className='w-full'>
        <CardHeader>
          <CardTitle>{t('Authorize Magpie')}</CardTitle>
          <CardDescription>
            {t(
              'Allow this Magpie installation to use your Ajam account quota for model requests.'
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          <p>{t('Confirm that this code matches the one shown in Magpie.')}</p>
          <p className='font-mono text-xl tracking-widest'>{userCode}</p>
          {approved ? (
            <p role='status'>
              {t('Authorization complete. You can return to Magpie.')}
            </p>
          ) : (
            <Button
              onClick={approve}
              disabled={pending || !/^[A-Za-z0-9]{12}$/.test(userCode)}
            >
              {t('Authorize Magpie')}
            </Button>
          )}
          <p className='text-muted-foreground text-sm'>
            {t('You can revoke this access in API keys.')}
          </p>
        </CardContent>
      </Card>
      <SecureVerificationDialog {...verification.dialogProps} />
    </main>
  )
}
