BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE user_role AS ENUM (
  'STUDENT',
  'ADMISSION_MANAGER',
  'DORM_MANAGER',
  'ADMIN'
);

CREATE TYPE admission_application_status AS ENUM (
  'DRAFT',
  'SUBMITTED',
  'UNDER_REVIEW',
  'APPROVED',
  'REJECTED',
  'ENROLLED'
);

CREATE TYPE dorm_application_status AS ENUM (
  'DRAFT',
  'SUBMITTED',
  'APPROVED',
  'REJECTED',
  'ASSIGNED',
  'MOVED_IN',
  'CANCELLED'
);

CREATE TYPE document_type AS ENUM (
  'IDENTITY_CARD',
  'TRANSCRIPT',
  'CERTIFICATE',
  'MEDICAL_CERTIFICATE',
  'PHOTO',
  'OTHER'
);

CREATE TYPE bed_status AS ENUM ('AVAILABLE', 'RESERVED', 'OCCUPIED', 'MAINTENANCE');
CREATE TYPE entity_type AS ENUM ('ADMISSION_APPLICATION', 'DORM_APPLICATION');

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(320) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  role user_role NOT NULL DEFAULT 'STUDENT',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  CONSTRAINT users_email_lowercase CHECK (email = LOWER(email))
);

CREATE TABLE admission_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  university_id VARCHAR(100) NOT NULL,
  program_id VARCHAR(100) NOT NULL,
  motivation_letter TEXT,
  status admission_application_status NOT NULL DEFAULT 'DRAFT',
  rejection_reason TEXT,
  submitted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  CONSTRAINT admission_rejection_reason_rule CHECK (
    status <> 'REJECTED' OR rejection_reason IS NOT NULL
  ),
  CONSTRAINT admission_submitted_at_rule CHECK (
    status = 'DRAFT' OR submitted_at IS NOT NULL
  )
);

CREATE TABLE dormitories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(150) NOT NULL UNIQUE,
  address TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE TABLE rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dormitory_id UUID NOT NULL REFERENCES dormitories(id) ON DELETE RESTRICT,
  room_number VARCHAR(30) NOT NULL,
  floor SMALLINT NOT NULL,
  capacity SMALLINT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  CONSTRAINT rooms_floor_positive CHECK (floor >= 0),
  CONSTRAINT rooms_capacity_positive CHECK (capacity > 0),
  CONSTRAINT rooms_unique_number UNIQUE (dormitory_id, room_number)
);

CREATE TABLE beds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE RESTRICT,
  bed_label VARCHAR(30) NOT NULL,
  status bed_status NOT NULL DEFAULT 'AVAILABLE',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  CONSTRAINT beds_unique_label UNIQUE (room_id, bed_label)
);

CREATE TABLE dorm_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  preferred_dormitory_id UUID REFERENCES dormitories(id) ON DELETE SET NULL,
  assigned_bed_id UUID REFERENCES beds(id) ON DELETE RESTRICT,
  status dorm_application_status NOT NULL DEFAULT 'DRAFT',
  rejection_reason TEXT,
  submitted_at TIMESTAMPTZ,
  assigned_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  CONSTRAINT dorm_rejection_reason_rule CHECK (
    status <> 'REJECTED' OR rejection_reason IS NOT NULL
  ),
  CONSTRAINT dorm_assignment_rule CHECK (
    status NOT IN ('ASSIGNED', 'MOVED_IN') OR assigned_bed_id IS NOT NULL
  )
);

CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  admission_application_id UUID REFERENCES admission_applications(id) ON DELETE CASCADE,
  dorm_application_id UUID REFERENCES dorm_applications(id) ON DELETE CASCADE,
  type document_type NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  storage_key TEXT NOT NULL UNIQUE,
  mime_type VARCHAR(150) NOT NULL,
  size_bytes BIGINT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  CONSTRAINT documents_size_positive CHECK (size_bytes > 0),
  CONSTRAINT documents_application_owner CHECK (
    admission_application_id IS NOT NULL OR dorm_application_id IS NOT NULL
  )
);

CREATE TABLE status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type entity_type NOT NULL,
  entity_id UUID NOT NULL,
  previous_status VARCHAR(50),
  new_status VARCHAR(50) NOT NULL,
  changed_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  comment TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX admission_one_active_per_student_idx
  ON admission_applications(student_id)
  WHERE deleted_at IS NULL AND status IN ('DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'ENROLLED');

CREATE UNIQUE INDEX dorm_one_active_per_student_idx
  ON dorm_applications(student_id)
  WHERE deleted_at IS NULL AND status IN ('DRAFT', 'SUBMITTED', 'APPROVED', 'ASSIGNED', 'MOVED_IN');

CREATE UNIQUE INDEX beds_one_active_assignment_idx
  ON dorm_applications(assigned_bed_id)
  WHERE deleted_at IS NULL AND assigned_bed_id IS NOT NULL AND status IN ('ASSIGNED', 'MOVED_IN');

CREATE INDEX users_role_idx ON users(role) WHERE deleted_at IS NULL;
CREATE INDEX admission_status_created_idx ON admission_applications(status, created_at DESC) WHERE deleted_at IS NULL;
CREATE INDEX admission_student_idx ON admission_applications(student_id) WHERE deleted_at IS NULL;
CREATE INDEX dorm_status_created_idx ON dorm_applications(status, created_at DESC) WHERE deleted_at IS NULL;
CREATE INDEX dorm_student_idx ON dorm_applications(student_id) WHERE deleted_at IS NULL;
CREATE INDEX rooms_dormitory_floor_idx ON rooms(dormitory_id, floor) WHERE deleted_at IS NULL;
CREATE INDEX beds_room_status_idx ON beds(room_id, status) WHERE deleted_at IS NULL;
CREATE INDEX documents_admission_idx ON documents(admission_application_id) WHERE deleted_at IS NULL;
CREATE INDEX documents_dorm_idx ON documents(dorm_application_id) WHERE deleted_at IS NULL;
CREATE INDEX status_history_entity_idx ON status_history(entity_type, entity_id, created_at DESC);

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_set_updated_at
BEFORE UPDATE ON users
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER admission_applications_set_updated_at
BEFORE UPDATE ON admission_applications
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER dormitories_set_updated_at
BEFORE UPDATE ON dormitories
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER rooms_set_updated_at
BEFORE UPDATE ON rooms
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER beds_set_updated_at
BEFORE UPDATE ON beds
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER dorm_applications_set_updated_at
BEFORE UPDATE ON dorm_applications
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

COMMIT;
