# Проверка архива

Проверено 15 июля 2026:

- `npm run typecheck` — успешно.
- `npm run build` — успешно.
- `npm test` — 3 из 3 тестов успешно.
- `node dist/server.js` — сервер запускается.
- `GET /health` — 200 OK.
- `GET /version` — 200 OK, версия `0.15.0`.
- Postman collection — корректный JSON.

PostgreSQL init-скрипты подготовлены для `postgres:16-alpine`, но их фактический запуск в среде сборки не выполнялся, потому что Docker и `psql` здесь недоступны. Для локальной проверки выполните `npm run db:up`, затем откройте `GET /database/health`.
