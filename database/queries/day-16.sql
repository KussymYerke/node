SELECT a.id, a.status, u.email FROM admission_applications a JOIN users u ON u.id = a.student_id WHERE a.deleted_at IS NULL ORDER BY a.created_at DESC;
SELECT status, COUNT(*) FROM admission_applications WHERE deleted_at IS NULL GROUP BY status;
SELECT r.room_number, COUNT(b.id) FILTER (WHERE b.status = 'AVAILABLE') AS free_beds FROM rooms r LEFT JOIN beds b ON b.room_id = r.id GROUP BY r.id;
SELECT * FROM admission_applications WHERE deleted_at IS NULL ORDER BY created_at DESC LIMIT 20 OFFSET 0;
