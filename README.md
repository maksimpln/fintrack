# FinTrack

Финансовый трекер: расходы и доходы, бюджеты по категориям, цели накоплений, кэшбэк и аналитика с графиками.

| Слой | Технологии |
| --- | --- |
| Интерфейс | React 19, TypeScript, React Router 7, Vite 6, CSS Modules на дизайн-токенах |
| Данные | Клиентские моки, без сервера |
| Публикация | GitHub Pages |

Демо-доступ: `demo@balans.ru` / `demo1234`.

## Запуск

Нужен Node.js 20+.

```bash
cd frontend
npm ci
VITE_MOCK=1 npm run dev   # http://localhost:5180
npm run build             # сборка в frontend/dist
npm test                  # тесты клиентской части
```

## Публикация

Workflow `.github/workflows/pages.yml` собирает `frontend` под подкаталог `/fintrack/` и публикует на GitHub Pages. Для прямых ссылок копия `index.html` кладётся в `404.html`.
