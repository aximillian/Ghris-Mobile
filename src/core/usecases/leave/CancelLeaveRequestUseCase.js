// Talent membatalkan cutinya sendiri yang sudah final, sebelum hari pertama cutinya.
export class CancelLeaveRequestUseCase {
  constructor(leaveRepository) {
    this.leaveRepository = leaveRepository;
  }

  async execute(leaveRequestId, notes) {
    return await this.leaveRepository.cancelLeaveRequest(leaveRequestId, notes);
  }
}
