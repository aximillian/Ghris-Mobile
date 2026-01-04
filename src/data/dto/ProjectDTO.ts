export interface UserProjectResponseDTO {
  id: string;
  projectId: string;
  projectName?: string;
  userId: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ActiveProjectDTO {
  project: {
    id: string;
    name: string;
    description?: string;
    startDate?: string;
    endDate?: string;
    status?: string;
  };
}
