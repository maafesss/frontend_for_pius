import { useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  useGetPaymentStatusQuery,
  useSyncPaymentMutation,
} from '@shared/api/marketplaceApi'
import { ROUTES } from '@shared/config/routes'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2 } from 'lucide-react'

export function PaymentReturnPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const paymentIdParam = searchParams.get('paymentId')
  const paymentId = paymentIdParam ? Number(paymentIdParam) : NaN
  const validId = Number.isFinite(paymentId) && paymentId > 0

  const { data, error, isFetching, refetch } = useGetPaymentStatusQuery(
    paymentId,
    {
      skip: !validId,
      pollingInterval: 2500,
    }
  )

  const [syncPayment, { isLoading: isSyncing }] = useSyncPaymentMutation()

  useEffect(() => {
    if (!validId) return
    void syncPayment(paymentId)
      .unwrap()
      .then(() => refetch())
      .catch(() => {
        /* polling продолжит попытки */
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- один раз при возврате с ЮKassa
  }, [validId, paymentId])

  const handleManualSync = () => {
    void syncPayment(paymentId)
      .unwrap()
      .then(() => refetch())
      .catch(() => refetch())
  }

  if (!validId) {
    return (
      <Card className="mx-auto max-w-lg">
        <CardHeader>
          <CardTitle>Оплата</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            Не указан идентификатор платежа.
          </p>
          <Button asChild>
            <Link to={ROUTES.CART}>В корзину</Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  const status = data?.status
  const succeeded = status === 'succeeded'
  const canceled = status === 'canceled'
  const pending = !succeeded && !canceled

  return (
    <Card className="mx-auto max-w-lg">
      <CardHeader>
        <CardTitle>
          {succeeded
            ? 'Оплата прошла'
            : canceled
              ? 'Оплата отменена'
              : 'Проверяем оплату…'}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {pending && (isFetching || isSyncing || !data) && !error ? (
          <p className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Уточняем статус в ЮKassa (локально webhook не приходит)…
          </p>
        ) : null}
        {succeeded ? (
          <p className="text-muted-foreground">
            Заказ оплачен. Статус обновлён — можно посмотреть в личном кабинете.
          </p>
        ) : null}
        {canceled ? (
          <p className="text-muted-foreground">
            Платёж не завершён. Попробуйте оформить заказ снова.
          </p>
        ) : null}
        {error ? (
          <p className="text-destructive text-sm">
            Не удалось проверить статус. Нажмите кнопку ниже или обновите
            страницу.
          </p>
        ) : null}
        {pending ? (
          <Button
            type="button"
            variant="secondary"
            disabled={isSyncing}
            onClick={handleManualSync}
          >
            {isSyncing ? 'Проверяем…' : 'Я оплатил — подтвердить'}
          </Button>
        ) : null}
        <div className="flex flex-wrap gap-2">
          {succeeded ? (
            <Button onClick={() => navigate(ROUTES.DASHBOARD)}>
              В кабинет
            </Button>
          ) : (
            <Button asChild variant="outline">
              <Link to={ROUTES.CART}>В корзину</Link>
            </Button>
          )}
          <Button asChild variant="ghost">
            <Link to={ROUTES.HOME}>На главную</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
