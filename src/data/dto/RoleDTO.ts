export interface RoleResponseDTO {
  message: string;
  data: {
    userType: string;
    platform: string;
    roles: RoleItemDTO[];
  };
}

export interface RoleItemDTO {
  RoleId: string;
  RoleName: string;
  Description?: string;
  CreatedAt?: string;
  UpdatedAt?: string;
}