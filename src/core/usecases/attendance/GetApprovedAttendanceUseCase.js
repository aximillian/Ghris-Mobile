import {Logger} from '../../../infrastructure/logger/Logger';

export class GetApprovedAttendanceUseCase {
  constructor(attendanceRepository) {
    this.attendanceRepository = attendanceRepository;
  }

  async execute(page = 1, limit = 10) {
    try {
      Logger.info('📋 GetApprovedAttendanceUseCase.execute', {page, limit});

      if (page < 1) {
        throw new Error('Page must be greater than 0');
      }

      if (limit < 1 || limit > 100) {
        throw new Error('Limit must be between 1 and 100');
      }

      const result = await this.attendanceRepository.getApprovedAttendance(
        page,
        limit,
      );

      Logger.info(
        '✅ GetApprovedAttendanceUseCase completed:',
        result.data.length,
        'items',
      );

      return result;
    } catch (error) {
      Logger.error('❌ GetApprovedAttendanceUseCase error:', error);
      throw error;
    }
  }
}
