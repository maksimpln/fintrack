import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'

export function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24, textAlign: 'center',
    }}>
      <div style={{ fontSize: 11, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--text-3)' }}>Ошибка 404</div>
      <h1 style={{ fontSize: 40, fontWeight: 700, letterSpacing: '-.03em' }}>Страница не найдена</h1>
      <p style={{ fontSize: 13, color: 'var(--text-2)', maxWidth: 360 }}>
        Возможно, ссылка устарела или страница была перемещена.
      </p>
      <Button variant="primary" style={{ marginTop: 8 }} onClick={() => navigate('/app')}>
        На главную
      </Button>
    </div>
  )
}
