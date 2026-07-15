# Definition of Done — 15 июля

- [x] Добавлен PostgreSQL 16 в Docker Compose.
- [x] Созданы таблицы users, admission_applications, dorm_applications, documents, dormitories, rooms, beds, status_history.
- [x] Добавлены UUID primary keys.
- [x] Добавлены foreign keys и правила удаления.
- [x] Добавлены NOT NULL, UNIQUE и CHECK constraints.
- [x] Добавлены индексы для status, student_id, created_at, room и bed.
- [x] Добавлены partial unique indexes против дублирующихся активных заявок и двойного назначения кровати.
- [x] Добавлен seed с пользователями, общежитием, комнатами, кроватями и заявкой.
- [x] Добавлен GET /database/health.
- [x] Обновлены README, команды запуска и карта БД.
- [x] CRUD applications, validation, logging и global errors из этапа до 14 июля сохранены.
