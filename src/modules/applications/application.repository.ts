import type { PoolClient, QueryResultRow } from 'pg';
import { getPostgresPool } from '../../database/postgres.js';
import type { AdmissionApplication, ApplicationListQuery, CreateApplicationDto, UpdateApplicationDto } from './application.types.js';

interface ApplicationRow extends QueryResultRow {
  id: string; student_id: string; university_id: string; program_id: string; motivation_letter: string | null;
  status: AdmissionApplication['status']; rejection_reason: string | null; submitted_at: Date | null;
  created_at: Date; updated_at: Date; deleted_at: Date | null;
}

function mapRow(row: ApplicationRow): AdmissionApplication {
  return { id: row.id, studentId: row.student_id, universityId: row.university_id, programId: row.program_id,
    motivationLetter: row.motivation_letter, status: row.status, rejectionReason: row.rejection_reason,
    createdAt: row.created_at.toISOString(), updatedAt: row.updated_at.toISOString(), deletedAt: row.deleted_at?.toISOString() ?? null };
}

class ApplicationRepository {
  async findMany(query: ApplicationListQuery) {
    const values: unknown[] = []; const clauses = ['deleted_at IS NULL'];
    if (query.status) { values.push(query.status); clauses.push(`status = $${values.length}`); }
    if (query.studentId) { values.push(query.studentId); clauses.push(`student_id = $${values.length}`); }
    const where = clauses.join(' AND '); const direction = query.sort === 'createdAt:asc' ? 'ASC' : 'DESC';
    values.push(query.limit, (query.page - 1) * query.limit);
    const pool = getPostgresPool();
    const [items, count] = await Promise.all([
      pool.query<ApplicationRow>(`SELECT * FROM admission_applications WHERE ${where} ORDER BY created_at ${direction} LIMIT $${values.length-1} OFFSET $${values.length}`, values),
      pool.query<{ total: string }>(`SELECT COUNT(*) AS total FROM admission_applications WHERE ${where}`, values.slice(0, -2)),
    ]);
    return { data: items.rows.map(mapRow), total: Number(count.rows[0]?.total ?? 0) };
  }
  async findById(id: string, client: PoolClient | undefined = undefined) {
    const db = client ?? getPostgresPool(); const result = await db.query<ApplicationRow>('SELECT * FROM admission_applications WHERE id = $1 AND deleted_at IS NULL', [id]);
    return result.rows[0] ? mapRow(result.rows[0]) : undefined;
  }
  async findActiveByStudentId(studentId: string) {
    const result = await getPostgresPool().query<ApplicationRow>(`SELECT * FROM admission_applications WHERE student_id=$1 AND deleted_at IS NULL AND status <> 'REJECTED' LIMIT 1`, [studentId]);
    return result.rows[0] ? mapRow(result.rows[0]) : undefined;
  }
  async create(dto: CreateApplicationDto) {
    const result = await getPostgresPool().query<ApplicationRow>(`INSERT INTO admission_applications(student_id, university_id, program_id, motivation_letter) VALUES($1,$2,$3,$4) RETURNING *`, [dto.studentId,dto.universityId,dto.programId,dto.motivationLetter ?? null]);
    return mapRow(result.rows[0]!);
  }
  async update(id: string, dto: UpdateApplicationDto, client: PoolClient | undefined = undefined) {
    const db = client ?? getPostgresPool(); const entries = Object.entries(dto).filter(([,v])=>v!==undefined);
    const columnMap: Record<string,string> = { universityId:'university_id', programId:'program_id', motivationLetter:'motivation_letter', status:'status', rejectionReason:'rejection_reason' };
    const values = entries.map(([,v])=>v); const sets = entries.map(([k],i)=>`${columnMap[k]}=$${i+1}`);
    values.push(id); const result = await db.query<ApplicationRow>(`UPDATE admission_applications SET ${sets.join(', ')} WHERE id=$${values.length} AND deleted_at IS NULL RETURNING *`, values);
    return result.rows[0] ? mapRow(result.rows[0]) : undefined;
  }
  async softDelete(id: string) {
    const result = await getPostgresPool().query('UPDATE admission_applications SET deleted_at=NOW() WHERE id=$1 AND deleted_at IS NULL RETURNING id',[id]);
    return (result.rowCount ?? 0) > 0;
  }
}
export const applicationRepository = new ApplicationRepository();
