# PostgreSQL schema — 15 июля

## Зачем эта схема

Схема моделирует два реальных домена: поступление (`admission`) и общежитие (`dorm`). Она показывает PK/FK, `NOT NULL`, `UNIQUE`, `CHECK`, индексы, soft delete и автоматическое обновление `updated_at`.

```mermaid
erDiagram
  USERS ||--o{ ADMISSION_APPLICATIONS : submits
  USERS ||--o{ DORM_APPLICATIONS : submits
  USERS ||--o{ DOCUMENTS : owns
  DORMITORIES ||--o{ ROOMS : contains
  ROOMS ||--o{ BEDS : contains
  BEDS ||--o| DORM_APPLICATIONS : assigned_to
  ADMISSION_APPLICATIONS ||--o{ DOCUMENTS : has
  DORM_APPLICATIONS ||--o{ DOCUMENTS : has
  USERS ||--o{ STATUS_HISTORY : changes
```

## Главные ограничения

- Email пользователя уникален и хранится в lowercase.
- У студента может быть только одна активная admission-заявка.
- У студента может быть только одна активная dorm-заявка.
- Одна кровать не может быть назначена двум активным заявкам.
- `REJECTED` требует `rejection_reason`.
- `ASSIGNED` и `MOVED_IN` требуют `assigned_bed_id`.
- Номер комнаты уникален внутри общежития.
- Название кровати уникально внутри комнаты.

## Почему CRUD пока in-memory

15 июля по плану посвящено проектированию PostgreSQL-схемы. Подключение CRUD к ORM запланировано на 17 июля. Поэтому API продолжает работать без базы, а PostgreSQL можно изучать независимо через Docker и SQL-клиент.
