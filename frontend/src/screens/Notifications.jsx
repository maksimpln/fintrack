/* Уведомления: список событий, отметка о прочтении. */
import { markAllRead, markNotificationRead, useStore } from '../data/store.js'
import { Button, Card, Empty } from '../components/ui.jsx'

export function NotificationsScreen() {
  const data = useStore()
  const unread = data.notifications.filter((notification) => !notification.isRead).length

  return (
    <div className="stack">
      <Card
        title={`События · ${unread} новых`}
        action={unread > 0 ? <Button onClick={markAllRead}>Прочитать всё</Button> : null}
      >
        {data.notifications.length === 0 ? (
          <Empty title="Уведомлений нет" text="Здесь появятся операции, бюджеты и цели." />
        ) : (
          <div className="list">
            {data.notifications.map((notification) => (
              <div className="list-row" key={notification.id}>
                <span
                  className="cat-badge"
                  style={{
                    background: notification.isRead ? 'var(--surface-3)' : 'var(--accent-soft)',
                    color: notification.isRead ? 'var(--text-2)' : 'var(--accent-deep)',
                  }}
                >
                  {notification.isRead ? '·' : '!'}
                </span>
                <div className="grow">
                  <div className="name">{notification.title}</div>
                  <div className="sub">{notification.body}</div>
                </div>
                {!notification.isRead && (
                  <Button size="sm" onClick={() => markNotificationRead(notification.id)}>Прочитано</Button>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
