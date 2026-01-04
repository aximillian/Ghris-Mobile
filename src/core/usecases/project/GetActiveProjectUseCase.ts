import { IProjectRepository } from '../../repositories/IProjectRepository';
import { Project } from '../../entities/Project';

export class GetActiveProjectUseCase {
  constructor(private projectRepository: IProjectRepository) {}

  async execute(): Promise<Project | null> {
    return await this.projectRepository.getActiveProject();
  }
}
