import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Page } from '../../components/layout/Page'
import { Button } from '../../components/ui/Button'
import { Card, CardHead } from '../../components/ui/primitives'
import { Skeleton, ErrorState, StatusPill } from '../../components/ui/states'
import { Icon } from '../../components/ui/Icon'
import { operationsApi } from '../../api/operations.api'
import { useToast } from '../../contexts/toast-context'
import { money } from '../../services/money'
import { ruDateTime } from '../../services/date'
import type { OperationWithRefs } from '../../interfaces/domain'
import styles from './operation-detail.module.css'
import { CategoryTile } from '../../components/ui/CategoryTile'

type Status = 'loading' | 'error' | 'notfound' | 'success'

export function OperationDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { push } = useToast()
  const [status, setStatus] = useState<Status>('loading')
  const [op, setOp] = useState<OperationWithRefs | null>(null)

  function load() {
    if (!id) return
    setStatus('loading')
    operationsApi.byId(id).then(res => {
      if (!res) { setStatus('notfound'); return }
      setOp(res); setStatus('success')
    }).catch(() => setStatus('error'))
  }

  useEffect(load, [id])

  async function remove() {
    if (!id) return
    const ok = await operationsApi.remove(id)
    if (ok) { push('Операция удалена', 'success'); navigate('/app/operations') }
    else push('Не удалось удалить операцию', 'error')
  }

  return (
    <Page>
      <div className={styles.back}>
        <Link to="/app/operations" className={styles.backLink}>
          <Icon name="chev" size={14} style={{ transform: 'rotate(180deg)' }} /> К списку операций
        </Link>
      </div>

      {status === 'loading' && <Card><Skeleton rows={3} height={72} /></Card>}
      {status === 'error' && (
        <Card><ErrorState message="Операция не загрузилась." onRetry={() => void load()} /></Card>
      )}
      {status === 'notfound' && (
        <Card>
          <div className={styles.notFound}>
            <div className={styles.nfTitle}>Операция не найдена</div>
            <p className={styles.nfText}>Возможно, она была удалена или ссылка неверна.</p>
            <Button variant="primary" size="sm" onClick={() => navigate('/app/operations')}>
              Вернуться к списку
            </Button>
          </div>
        </Card>
      )}

      {status === 'success' && op && (
        <div className={styles.grid}>
          <Card>
            <div className={styles.amountHead}>
              <CategoryTile name={op.category?.name ?? 'Прочее'} icon={op.category?.icon} size={56} />
              <div>
                <div className={`${styles.amount} num`}>
                  {money(op.kind === 'expense' ? -op.amount : op.amount, op.kind === 'income')}
                </div>
                <div className={styles.merchant}>{op.merchant}</div>
                <div className={styles.statusRow}>
                  <StatusPill tone="ok">Успешно</StatusPill>
                  <span className={styles.statusNote}>{ruDateTime(op.occurredAt)}</span>
                </div>
              </div>
            </div>

            <div className={styles.actions}>
              <Button icon={<Icon name="edit" size={15} />} onClick={() => navigate('/app/operations')}>
                Изменить
              </Button>
              <Button icon={<Icon name="repeat" size={15} />}
                onClick={() => navigate('/app/operations/new')}>Повторить</Button>
              <Button variant="danger" icon={<Icon name="trash" size={15} />} onClick={remove}>
                Удалить
              </Button>
            </div>
          </Card>

          <Card>
            <CardHead title="Реквизиты операции" />
            <dl className={styles.kv}>
              <div><dt>Дата и время</dt><dd>{ruDateTime(op.occurredAt)}</dd></div>
              <div><dt>Счёт</dt><dd>{op.account?.name ?? '—'}</dd></div>
              <div><dt>Категория</dt><dd>{op.category?.name ?? 'Без категории'}</dd></div>
              <div><dt>Комментарий</dt><dd>{op.note || '—'}</dd></div>
              <div><dt>Статус</dt><dd>{op.status === 'done' ? 'Проведена' : 'В обработке'}</dd></div>
              <div><dt>Идентификатор</dt><dd className={styles.mono}>{op.id}</dd></div>
            </dl>

            <div className={styles.similar}>
              <CardHead title="Похожие операции" action="Все" to="/app/operations" />
              {[
                { icon: 'cart', title: 'Пятёрочка', sub: 'вчера, 14:05', amount: '− 1 120 ₽' },
                { icon: 'cart', title: 'Перекрёсток', sub: '26 октября, 19:10', amount: '− 1 960 ₽' },
              ].map(r => (
                <div key={r.title} className={styles.simRow}>
                  <CategoryTile name="Супермаркеты" icon={r.icon} />
                  <div className={styles.simText}>
                    <div className={styles.simTitle}>{r.title}</div>
                    <div className={styles.simSub}>{r.sub}</div>
                  </div>
                  <div className={`${styles.simAmount} num`}>{r.amount}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </Page>
  )
}
