import { HttpClient } from '../../../infrastructure/http/HttpClient';
import { Logger } from '../../../infrastructure/logger/Logger';
import { AttendanceCreateResponseDTO, MyAttendanceResponseDTO, PendingApprovalsResponseDTO, ApproveAttendanceResponseDTO } from '../../dto/AttendanceDTO';
import { AttendanceCreateRequest, AttendanceApprovalRequest } from '../../../core/entities/Attendance';

export class AttendanceRemoteDataSource {
  constructor(private httpClient: HttpClient) {}

  async createAttendance(request: AttendanceCreateRequest): Promise<AttendanceCreateResponseDTO> {
    try {
      Logger.info('📡 AttendanceRemoteDataSource.createAttendance');
      
      // Create FormData for multipart/form-data
      const formData = new FormData();
      formData.append('AttendanceDateTaskReceived', request.attendanceDateTaskReceived);
      formData.append('AttendanceStartTime', request.attendanceStartTime);
      formData.append('AttendanceEndTime', request.attendanceEndTime);
      formData.append('AttendanceActivity', request.attendanceActivity);
      formData.append('AttendanceTaskDueDate', request.attendanceTaskDueDate);
      formData.append('ProjectId', request.projectId);
      
      // Append file if exists
      if (request.attendanceFile) {
        formData.append('attendanceFile', request.attendanceFile);
      }
      
      const response = await this.httpClient.post<AttendanceCreateResponseDTO>(
        '/attendance/create',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      
      Logger.info('✅ Attendance created:', response);
      return response;
    } catch (error: any) {
      Logger.error('❌ AttendanceRemoteDataSource.createAttendance error:', error);
      throw error;
    }
  }

  async getMyAttendance(page: number, limit: number): Promise<MyAttendanceResponseDTO> {
    try {
      Logger.info('📡 AttendanceRemoteDataSource.getMyAttendance', { page, limit });
      
      const response = await this.httpClient.post<MyAttendanceResponseDTO>(
        '/attendance/my-attendance',
        {
          page,
          limit,
        }
      );
      
      Logger.info('✅ My attendance fetched:', response.data.data.length, 'items');
      return response;
    } catch (error: any) {
      Logger.error('❌ AttendanceRemoteDataSource.getMyAttendance error:', error);
      throw error;
    }
  }

  async getPendingApprovals(page: number, limit: number): Promise<PendingApprovalsResponseDTO> {
    try {
      Logger.info('📡 AttendanceRemoteDataSource.getPendingApprovals', { page, limit });
      
      const response = await this.httpClient.post<PendingApprovalsResponseDTO>(
        '/attendance/pending-approval',
        {
          page,
          limit,
        }
      );
      
      Logger.info('✅ Pending approvals fetched:', response.data.data.length, 'items');
      return response;
    } catch (error: any) {
      Logger.error('❌ AttendanceRemoteDataSource.getPendingApprovals error:', error);
      throw error;
    }
  }

  async approveAttendance(request: AttendanceApprovalRequest): Promise<ApproveAttendanceResponseDTO> {
    try {
      Logger.info('📡 AttendanceRemoteDataSource.approveAttendance', request);
      
      const response = await this.httpClient.post<ApproveAttendanceResponseDTO>(
        '/attendance/approve',
        {
          AttendanceId: request.attendanceId,
          action: request.action,
        }
      );
      
      Logger.info('✅ Attendance approved/rejected');
      return response;
    } catch (error: any) {
      Logger.error('❌ AttendanceRemoteDataSource.approveAttendance error:', error);
      throw error;
    }
  }
}
