# FinTrack — финансовый трекер

Учебный проект

Приложение для учёта личных финансов: операции, бюджеты по категориям, цели накоплений,
счета и карты, подписки, кэшбэк, аналитика.

## Стек

| Слой | Технологии |
| --- | --- |
| Фронтенд | React 19, TypeScript, Vite, React Router 7, CSS Modules |
| Состояние | Context API (авторизация, настройки, фильтры, уведомления) |
| Бэкенд | Node.js, Express, Prisma 6, PostgreSQL 17, JWT + refresh-сессии |
| Публикация | Интерфейс — GitHub Pages, API и база — VPS Ubuntu 24.04, nginx, Docker Compose, certbot |

## Запуск

Нужны Node.js 20+ и Docker (для PostgreSQL).

```bash
# 1. База
cd backend
docker compose up -d          # PostgreSQL 17 на 127.0.0.1:5433
cp .env.example .env
npm install
npx prisma migrate dev        # схема на 14 таблиц
npm run seed                  # демо-данные за 6 месяцев

# 2. API
npm run dev                   # http://127.0.0.1:3001/api/v1/health

# 3. Интерфейс
cd ../frontend
npm install
npm run dev                   # http://localhost:5180
npm run build                 # сборка в dist/
```
