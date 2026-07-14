# University Services Backend

Учебный production-like backend по плану Node.js до **14 июля 2026 включительно**. Основа проекта взята из тем setup, runtime, TypeScript, routing architecture, HTTP/REST, middleware, validation и error handling.

## Стек

- Node.js 20+
- TypeScript strict mode
- Express
- Zod validation
- Vitest + Supertest
- PostgreSQL 16 через Docker Compose — подготовлен для следующего этапа, но текущий CRUD использует in-memory repository

## Быстрый запуск

```bash
cp .env.example .env
npm install
npm run dev
```

Сервер: `http://localhost:3000`

Проверка всего проекта:

```bash
npm run check
```

PostgreSQL при необходимости:

```bash
docker compose up -d postgres
docker compose ps
```

## npm scripts

```bash
npm run dev        # development server с watch
npm run build      # компиляция в dist
npm start          # запуск собранного проекта
npm run typecheck  # TypeScript без генерации файлов
npm test           # API tests
npm run lint       # ESLint
npm run format     # Prettier
npm run check      # typecheck + tests + build
```

## Архитектура

```text
Request
  → route
  → validation middleware
  → controller
  → service
  → repository interface
  → in-memory repository
  → response / global error handler
```

```text
src/
  config/
  common/
    errors/
    http/
    middleware/
    types/
    utils/
  modules/
    applications/
      controllers/
      dto/
      repositories/
      routes/
      services/
      types/
    dorm/types/
    users/types/
  app.ts
  server.ts
```

## Endpoints

| Method | URL | Результат |
|---|---|---|
| GET | `/health` | health check |
| GET | `/version` | версия и environment |
| GET | `/api/applications` | список, фильтры, поиск, пагинация, сортировка |
| GET | `/api/applications/:id` | одна заявка |
| POST | `/api/applications` | создать заявку |
| PATCH | `/api/applications/:id` | изменить заявку |
| DELETE | `/api/applications/:id` | soft delete, `204 No Content` |

### List query

```http
GET /api/applications?status=SUBMITTED&page=1&limit=20&sort=createdAt:desc
```

Поддерживаемые параметры:

- `status`: `DRAFT`, `SUBMITTED`, `UNDER_REVIEW`, `APPROVED`, `REJECTED`, `ENROLLED`
- `studentId`: UUID
- `search`: поиск по `programCode` и `motivation`
- `page`: положительное целое число
- `limit`: 1–100
- `sort`: `createdAt|updatedAt|programCode` + `asc|desc`

Пример с реальным статусом:

```bash
curl 'http://localhost:3000/api/applications?status=DRAFT&page=1&limit=20&sort=createdAt:desc'
```

## Создание заявки

```bash
curl -X POST http://localhost:3000/api/applications \
  -H 'Content-Type: application/json' \
  -H 'x-request-id: local-check-001' \
  -d '{
    "studentId": "33333333-3333-4333-8333-333333333333",
    "programCode": "SE-BSC",
    "motivation": "I want to study software engineering and build reliable digital products."
  }'
```

Успешный ответ имеет единый формат:

```json
{
  "success": true,
  "data": {},
  "requestId": "local-check-001"
}
```

Ошибка validation:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request body",
    "details": [
      {
        "path": "studentId",
        "message": "Must be a valid UUID"
      }
    ]
  },
  "requestId": "..."
}
```

## Реализованные production-практики

- `.env` не коммитится; есть `.env.example`.
- Environment variables валидируются при старте.
- `app.ts` и `server.ts` разделены для тестируемости.
- Graceful shutdown.
- TypeScript strict mode и DTO без `any`.
- Controller не содержит бизнес-логику.
- Repository зависит от интерфейса и готов к замене на Prisma/TypeORM.
- Validation выполняется до service.
- Единый global error handler.
- Stack trace не возвращается клиенту.
- Каждый request имеет `requestId`.
- JSON logs содержат method, URL, statusCode и duration.
- Проверяются happy path и error path.

## Тестовые seed ID

```text
Application A: aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa
Application B: bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb
Student A:     11111111-1111-4111-8111-111111111111
Student B:     22222222-2222-4222-8222-222222222222
```

## Postman

Импортируй:

```text
postman/University-Services.postman_collection.json
```

## Что пока намеренно не реализовано

Это версия **по 14 июля включительно**. PostgreSQL schema, SQL, ORM, migrations, transactions, auth, roles, files, Swagger и расширенные security rules идут с 15 июля и далее по исходному плану.

Подробная сверка по каждому дню находится в `docs/PLAN_PROGRESS.md`.
