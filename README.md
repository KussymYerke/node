# University Services Backend — до 19 июля включительно

Учебный production-like backend для подготовки к работе с Admission & Dorm. Стек: Node.js, TypeScript, Express, Zod, PostgreSQL 16, Docker Compose, Vitest.

## Что реализовано до 14 июля

- `app.ts` / `server.ts` split и graceful shutdown.
- Конфигурация через `.env`.
- `GET /health` и `GET /version`.
- CRUD `/applications`.
- Слои controller → service → repository.
- Pagination, filtering и sorting.
- Zod validation для body/query/params.
- `requestId`, JSON request logging и global error handler.
- Единый формат ошибок.
- E2E-тесты и Postman collection.

## Обновление за 15 июля

- PostgreSQL 16 через Docker Compose.
- SQL schema: users, admission applications, dorm applications, documents, dormitories, rooms, beds, status history.
- PK/FK, `NOT NULL`, `UNIQUE`, `CHECK`, индексы и partial unique indexes.
- Seed data.
- `GET /database/health` для проверки соединения.
- Mermaid-карта БД и checklist дня.

> CRUD applications пока использует in-memory repository. Это сделано намеренно: подключение ORM по плану будет 17 июля.

## Запуск API

```bash
cp .env.example .env
npm install
npm run dev
```

API: `http://localhost:3000`

```text
GET    /health
GET    /version
GET    /database/health
GET    /applications
GET    /applications/:id
POST   /applications
PATCH  /applications/:id
DELETE /applications/:id
```

## Запуск PostgreSQL

Требуется Docker Desktop.

```bash
npm run db:up
npm run db:logs
```

При первом запуске PostgreSQL автоматически выполнит:

```text
database/init/001_schema.sql
database/init/002_seed.sql
```

Проверка:

```bash
curl http://localhost:3000/database/health
```

Полный пересозданный volume и повторное выполнение init SQL:

```bash
npm run db:reset
```

Остановка:

```bash
npm run db:down
```

## Примеры API

Создание заявки:

```bash
curl -X POST http://localhost:3000/applications \
  -H 'Content-Type: application/json' \
  -d '{
    "studentId": "11111111-1111-4111-8111-111111111111",
    "universityId": "KBTU",
    "programId": "Information Systems",
    "motivationLetter": "I want to study information systems and build useful services."
  }'
```

Список:

```bash
curl 'http://localhost:3000/applications?page=1&limit=20&sort=createdAt:desc'
```

## Проверка качества

```bash
npm run typecheck
npm run build
npm test
```

## Структура

```text
src/
  config/
  common/
    errors/
    middleware/
    types/
  database/
  modules/
    applications/
    database/
    health/
database/
  init/
    001_schema.sql
    002_seed.sql
docs/
postman/
tests/
```

## Материалы за 15 июля

- `database/init/001_schema.sql` — основная PostgreSQL-схема.
- `database/init/002_seed.sql` — учебные данные.
- `docs/database-schema.md` — объяснение связей и ограничений.
- `docs/day-15-checklist.md` — Definition of Done.


## Обновления 16–19 июля

- **16 июля:** SQL-практика: JOIN, GROUP BY, агрегаты, pagination.
- **17 июля:** typed Repository/Data Mapper поверх `pg`; applications CRUD теперь работает с PostgreSQL, а не с массивом.
- **18 июля:** SQL migrations и связи One-to-Many / optional relations.
- **19 июля:** ACID-транзакция при смене статуса и запись истории.

