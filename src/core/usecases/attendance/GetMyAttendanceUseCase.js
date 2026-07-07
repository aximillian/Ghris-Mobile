import {Logger} from '../../../infrastructure/logger/Logger';

export class GetMyAttendanceUseCase {
  constructor(attendanceRepository) {
    this.attendanceRepository = attendanceRepository;
  }

  async execute(page = 1, limit = 10) {
    try {
      Logger.info('🎯 GetMyAttendanceUseCase.execute', {page, limit});
      const result = await this.attendanceRepository.getMyAttendance(
        page,
        limit,
      );
      Logger.info('✅ My attendance fetched:', result.data.length, 'items');
      return result;
    } catch (error) {
      Logger.error('❌ GetMyAttendanceUseCase.execute error:', error);
      throw error;
    }
  }
}
