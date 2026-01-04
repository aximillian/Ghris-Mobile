import { IAttendanceRepository } from '../../repositories/IAttendanceRepository';
import { Attendance } from '../../entities/Attendance';
import { Logger } from '../../../infrastructure/logger/Logger';

export class GetMyAttendanceUseCase {
  constructor(private attendanceRepository: IAttendanceRepository) {}

  async execute(page: number = 1, limit: number = 10): Promise<{ data: Attendance[]; totalCount: number; totalPages: number }> {
    try {
      Logger.info('🎯 GetMyAttendanceUseCase.execute', { page, limit });
      
      const result = await this.attendanceRepository.getMyAttendance(page, limit);
      
      Logger.info('✅ My attendance fetched:', result.data.length, 'items');
      return result;
    } catch (error: any) {
      Logger.error('❌ GetMyAttendanceUseCase.execute error:', error);
      throw error;
    }
  }
}
