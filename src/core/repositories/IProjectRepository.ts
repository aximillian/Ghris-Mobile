import { Project } from '../entities/Project';

export interface IProjectRepository {
  getActiveProject(): Promise<Project | null>;
}
