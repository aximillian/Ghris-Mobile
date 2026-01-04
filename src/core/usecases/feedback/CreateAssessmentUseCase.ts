import { IFeedbackRepository } from '../../repositories/IFeedbackRepository';
import { CreateAssessmentRequest } from '../../entities/Feedback';

export class CreateAssessmentUseCase {
  constructor(private feedbackRepository: IFeedbackRepository) {}

  async execute(request: CreateAssessmentRequest): Promise<void> {
    // Validation
    if (!request.userId || !request.projectId || !request.title || !request.notes) {
      throw new Error('All fields are required');
    }

    if (request.title.trim().length < 3) {
      throw new Error('Title must be at least 3 characters');
    }

    if (request.notes.trim().length < 10) {
      throw new Error('Notes must be at least 10 characters');
    }

    return await this.feedbackRepository.createAssessment(request);
  }
}
