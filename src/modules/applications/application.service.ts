import { ConflictError, NotFoundError } from '../../common/errors/app-error.js';
import { getPostgresPool } from '../../database/postgres.js';
import { applicationRepository } from './application.repository.js';
import type { ApplicationListQuery, ApplicationStatus, CreateApplicationDto, UpdateApplicationDto } from './application.types.js';
const transitions: Record<ApplicationStatus, ApplicationStatus[]> = { DRAFT:['SUBMITTED'], SUBMITTED:['UNDER_REVIEW'], UNDER_REVIEW:['APPROVED','REJECTED'], APPROVED:['ENROLLED'], REJECTED:[], ENROLLED:[] };
class ApplicationService {
 async list(q:ApplicationListQuery){const r=await applicationRepository.findMany(q);return{data:r.data,meta:{page:q.page,limit:q.limit,total:r.total,totalPages:Math.ceil(r.total/q.limit)}};}
 async getById(id:string){const a=await applicationRepository.findById(id);if(!a)throw new NotFoundError('Application not found','APPLICATION_NOT_FOUND');return a;}
 async create(dto:CreateApplicationDto){if(await applicationRepository.findActiveByStudentId(dto.studentId))throw new ConflictError('Student already has an active admission application','ACTIVE_APPLICATION_EXISTS');return applicationRepository.create(dto);}
 async update(id:string,dto:UpdateApplicationDto){const current=await this.getById(id);if(dto.status&&dto.status!==current.status){if(!transitions[current.status].includes(dto.status))throw new ConflictError(`Invalid status transition: ${current.status} → ${dto.status}`,'INVALID_STATUS_TRANSITION');if(dto.status==='REJECTED'&&!dto.rejectionReason)throw new ConflictError('rejectionReason is required when status becomes REJECTED','REJECTION_REASON_REQUIRED');const client=await getPostgresPool().connect();try{await client.query('BEGIN');const updated=await applicationRepository.update(id,dto,client);await client.query(`INSERT INTO status_history(entity_type,entity_id,previous_status,new_status,changed_by,comment) VALUES('ADMISSION_APPLICATION',$1,$2,$3,$4,$5)`,[id,current.status,dto.status,current.studentId,dto.rejectionReason??null]);await client.query('COMMIT');return updated!;}catch(e){await client.query('ROLLBACK');throw e;}finally{client.release();}}const updated=await applicationRepository.update(id,dto);if(!updated)throw new NotFoundError('Application not found','APPLICATION_NOT_FOUND');return updated;}
 async delete(id:string){if(!await applicationRepository.softDelete(id))throw new NotFoundError('Application not found','APPLICATION_NOT_FOUND');}
}
export const applicationService=new ApplicationService();
