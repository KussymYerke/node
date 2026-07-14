# Что реализовано по плану до 14 июля включительно

## 9 июля — Setup

- Node.js + TypeScript repository.
- `.env.example`, ESLint, Prettier, npm scripts.
- Docker Compose с PostgreSQL 16 для следующего этапа.
- `GET /health`.

## 10 июля — Runtime + TypeScript skeleton

- `app.ts` отделён от `server.ts`.
- Конфигурация валидируется через Zod.
- `GET /version`.
- Graceful shutdown для `SIGINT` и `SIGTERM`.
- Секреты и настройки читаются из environment variables.

## 11 июля — TypeScript backend

- Типы `User`, `AdmissionApplication`, `DormApplication`.
- Enum для ролей и статусов.
- DTO и response types разделены.
- `passwordHash` исключён из `UserResponse`.
- Strict TypeScript и запрет `any` через ESLint.

## 12 июля — Routing architecture

- Слои `route → controller → service → repository`.
- CRUD заявок.
- Controller работает только с HTTP, service — с бизнес-логикой, repository — с хранением.
- Repository задан интерфейсом, поэтому in-memory реализацию можно заменить ORM.

## 13 июля — HTTP + REST

- Коды `200`, `201`, `204`, `400`, `404`, `409`, `500`.
- Query params, path params, body, headers.
- Пагинация, фильтрация, поиск и сортировка.
- Ответ списка содержит `data + meta`.
- `limit` ограничен диапазоном 1–100.

## 14 июля — Middleware + errors + validation

- Request lifecycle middleware.
- `requestId` принимается из `x-request-id` или генерируется автоматически.
- Structured request logs: method, URL, status, duration, requestId.
- Zod validation до вызова service.
- Global error handler.
- Stack trace не отправляется клиенту.
- Единый формат ошибок.
- API tests для happy path и error paths.
