import { Attendance, AttendanceCreateRequest, AttendanceApprovalRequest } from '../entities/Attendance';

export interface IAttendanceRepository {
  createAttendance(request: AttendanceCreateRequest): Promise<Attendance>;
  getTodayAttendance(): Promise<Attendance | null>;
  getMyAttendance(page: number, limit: number): Promise<{ data: Attendance[]; totalCount: number; totalPages: number }>;
  getPendingApprovals(page: number, limit: number): Promise<{ data: Attendance[]; page: number; limit: number; total: number; totalPages: number }>;
  approveAttendance(request: AttendanceApprovalRequest): Promise<Attendance>;
}
