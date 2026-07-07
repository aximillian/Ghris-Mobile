import {Logger} from '../../../infrastructure/logger/Logger';

const logger = Logger;

export class GetApprovedLeaveUseCase {
  constructor(leaveRepository) {
    this.leaveRepository = leaveRepository;
  }

  async execute(page = 1, limit = 10) {
    try {
      logger.info('📋 GetApprovedLeaveUseCase.execute', {page, limit});

      if (page < 1) {
        throw new Error('Page must be greater than 0');
      }

      if (limit < 1 || limit > 100) {
        throw new Error('Limit must be between 1 and 100');
      }

      const result = await this.leaveRepository.getApprovedLeave(page, limit);

      logger.info(
        '✅ GetApprovedLeaveUseCase completed:',
        result.data.length,
        'items',
      );

      return result;
    } catch (error) {
      logger.error('❌ GetApprovedLeaveUseCase error:', error);
      throw error;
    }
  }
}
