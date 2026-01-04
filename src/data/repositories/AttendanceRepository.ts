import { IAttendanceRepository } from '../../core/repositories/IAttendanceRepository';
import { Attendance, AttendanceCreateRequest, AttendanceApprovalRequest } from '../../core/entities/Attendance';
import { AttendanceRemoteDataSource } from '../datasources/remote/AttendanceRemoteDataSource';
import { Logger } from '../../infrastructure/logger/Logger';
import { AppError } from '../../infrastructure/error/AppError';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TODAY_ATTENDANCE_KEY = '@today_attendance';

export class AttendanceRepository implements IAttendanceRepository {
  constructor(private remoteDataSource: AttendanceRemoteDataSource) {}

  async createAttendance(request: AttendanceCreateRequest): Promise<Attendance> {
    try {
      Logger.info('📝 AttendanceRepository.createAttendance');
      
      const response = await this.remoteDataSource.createAttendance(request);
      
      // Normalize date to YYYY-MM-DD format using local date
      let normalizedDate = response.data.AttendanceDateTaskReceived;
      try {
        // Try to parse and normalize the date
        const dateObj = new Date(response.data.AttendanceDateTaskReceived);
        normalizedDate = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(dateObj.getDate()).padStart(2, '0')}`;
      } catch (e) {
        // If parsing fails, use the original value
        Logger.warn('Could not normalize date, using original:', normalizedDate);
      }
      
      const attendance: Attendance = {
        id: response.data.AttendanceId,
        attendanceDateTaskReceived: normalizedDate,
        attendanceStartTime: response.data.AttendanceStartTime,
        attendanceEndTime: response.data.AttendanceEndTime,
        attendanceActivity: response.data.AttendanceActivity,
        attendanceTaskDueDate: response.data.AttendanceTaskDueDate,
        projectId: response.data.ProjectId,
        attendanceFile: response.data.AttendancePath,
        approvalStatus: response.data.ApprovalStatus,
        currentApproverId: response.data.CurrentApproverId,
        createdAt: response.data.createdAt,
        updatedAt: response.data.updatedAt,
      };
      
      // Save to local storage for today's attendance
      Logger.info('Saving attendance with date:', normalizedDate);
      await AsyncStorage.setItem(TODAY_ATTENDANCE_KEY, JSON.stringify(attendance));
      
      Logger.info('✅ Attendance created successfully');
      return attendance;
    } catch (error: any) {
      Logger.error('❌ AttendanceRepository.createAttendance error:', error);
      
      throw new AppError(
        error.response?.data?.message || 'Failed to create attendance',
        error.response?.status || 500
      );
    }
  }

  async getTodayAttendance(): Promise<Attendance | null> {
    try {
      const data = await AsyncStorage.getItem(TODAY_ATTENDANCE_KEY);
      if (!data) {
        Logger.info('No attendance data in storage');
        return null;
      }
      
      const attendance: Attendance = JSON.parse(data);
      
      // Check if it's today's attendance using local date
      const now = new Date();
      const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      
      Logger.info('Comparing dates:', {
        storedDate: attendance.attendanceDateTaskReceived,
        todayDate: today,
        isMatch: attendance.attendanceDateTaskReceived === today
      });
      
      if (attendance.attendanceDateTaskReceived !== today) {
        // Clear old data
        Logger.info('Clearing old attendance data');
        await AsyncStorage.removeItem(TODAY_ATTENDANCE_KEY);
        return null;
      }
      
      Logger.info('Returning today attendance');
      return attendance;
    } catch (error) {
      Logger.error('❌ Failed to get today attendance:', error);
      return null;
    }
  }

  async getMyAttendance(page: number, limit: number): Promise<{ data: Attendance[]; totalCount: number; totalPages: number }> {
    try {
      Logger.info('📝 AttendanceRepository.getMyAttendance', { page, limit });
      
      const response = await this.remoteDataSource.getMyAttendance(page, limit);
      
      Logger.info('📊 Raw response structure:', JSON.stringify(response, null, 2));
      
      const attendances: Attendance[] = response.data.data.map(item => ({
        id: item.AttendanceId,
        attendanceDateTaskReceived: item.AttendanceDateTaskReceived,
        attendanceStartTime: item.AttendanceStartTime,
        attendanceEndTime: item.AttendanceEndTime,
        attendanceActivity: item.AttendanceActivity,
        attendanceTaskDueDate: item.AttendanceTaskDueDate,
        projectId: item.ProjectId,
        attendanceFile: item.AttendancePath,
        approvalStatus: item.ApprovalStatus,
        currentApproverId: item.CurrentApproverId,
        projectName: item.project?.ProjectName,
        approverName: item.currentApprover?.UserName,
        approverEmail: item.currentApprover?.UserEmail,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      }));
      
      Logger.info('✅ My attendance fetched successfully:', attendances.length, 'items');
      
      return {
        data: attendances,
        totalCount: response.data.total,
        totalPages: response.data.totalPages,
      };
    } catch (error: any) {
      Logger.error('❌ AttendanceRepository.getMyAttendance error:', error);
      
      throw new AppError(
        error.response?.data?.message || 'Failed to fetch my attendance',
        error.response?.status || 500
      );
    }
  }

  async getPendingApprovals(page: number, limit: number): Promise<{ data: Attendance[]; page: number; limit: number; total: number; totalPages: number }> {
    try {
      Logger.info('📝 AttendanceRepository.getPendingApprovals', { page, limit });
      
      const response = await this.remoteDataSource.getPendingApprovals(page, limit);
      
      const attendances: Attendance[] = response.data.data.map(item => ({
        id: item.AttendanceId,
        attendanceDateTaskReceived: item.AttendanceDateTaskReceived,
        attendanceStartTime: item.AttendanceStartTime,
        attendanceEndTime: item.AttendanceEndTime,
        attendanceActivity: item.AttendanceActivity,
        attendanceTaskDueDate: item.AttendanceTaskDueDate,
        projectId: item.ProjectId,
        attendanceFile: item.AttendancePath,
        approvalStatus: item.ApprovalStatus,
        currentApproverId: item.CurrentApproverId,
        projectName: item.project?.ProjectName,
        userName: item.user?.UserName,
        userEmail: item.user?.UserEmail,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      }));
      
      Logger.info('✅ Pending approvals fetched successfully:', attendances.length, 'items');
      
      return {
        data: attendances,
        page: response.data.page,
        limit: response.data.limit,
        total: response.data.total,
        totalPages: response.data.totalPages,
      };
    } catch (error: any) {
      Logger.error('❌ AttendanceRepository.getPendingApprovals error:', error);
      
      throw new AppError(
        error.response?.data?.message || 'Failed to fetch pending approvals',
        error.response?.status || 500
      );
    }
  }

  async approveAttendance(request: AttendanceApprovalRequest): Promise<Attendance> {
    try {
      Logger.info('📝 AttendanceRepository.approveAttendance', request);
      
      const response = await this.remoteDataSource.approveAttendance(request);
      
      const attendance: Attendance = {
        id: response.data.attendance.AttendanceId,
        attendanceDateTaskReceived: response.data.attendance.AttendanceDateTaskReceived,
        attendanceStartTime: response.data.attendance.AttendanceStartTime,
        attendanceEndTime: response.data.attendance.AttendanceEndTime,
        attendanceActivity: response.data.attendance.AttendanceActivity,
        attendanceTaskDueDate: response.data.attendance.AttendanceTaskDueDate,
        projectId: response.data.attendance.ProjectId,
        attendanceFile: response.data.attendance.AttendancePath,
        approvalStatus: response.data.attendance.ApprovalStatus,
        currentApproverId: response.data.attendance.CurrentApproverId,
        userName: response.data.attendance.user?.UserName,
        userEmail: response.data.attendance.user?.UserEmail,
        createdAt: response.data.attendance.createdAt,
        updatedAt: response.data.attendance.updatedAt,
      };
      
      Logger.info('✅ Attendance approved/rejected successfully');
      return attendance;
    } catch (error: any) {
      Logger.error('❌ AttendanceRepository.approveAttendance error:', error);
      
      throw new AppError(
        error.response?.data?.message || 'Failed to approve/reject attendance',
        error.response?.status || 500
      );
    }
  }
}
