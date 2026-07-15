BEGIN;

INSERT INTO users (id, email, password_hash, first_name, last_name, role)
VALUES
  ('11111111-1111-4111-8111-111111111111', 'student@example.com', 'not-a-real-hash', 'Demo', 'Student', 'STUDENT'),
  ('22222222-2222-4222-8222-222222222222', 'admission.manager@example.com', 'not-a-real-hash', 'Admission', 'Manager', 'ADMISSION_MANAGER'),
  ('33333333-3333-4333-8333-333333333333', 'dorm.manager@example.com', 'not-a-real-hash', 'Dorm', 'Manager', 'DORM_MANAGER');

INSERT INTO dormitories (id, name, address)
VALUES ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'Dormitory A', 'Almaty, Example street 1');

INSERT INTO rooms (id, dormitory_id, room_number, floor, capacity)
VALUES
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '101', 1, 2),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '102', 1, 2);

INSERT INTO beds (room_id, bed_label)
VALUES
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', 'A'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', 'B'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2', 'A'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2', 'B');

INSERT INTO admission_applications (
  student_id,
  university_id,
  program_id,
  motivation_letter,
  status
)
VALUES (
  '11111111-1111-4111-8111-111111111111',
  'KBTU',
  'Information Systems',
  'Seed application used for PostgreSQL schema practice.',
  'DRAFT'
);

COMMIT;
