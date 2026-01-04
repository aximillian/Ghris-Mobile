export interface Role {
  id: string;
  roleName: string;
  description?: string;
  permissions?: string[];
  createdAt?: string;
  updatedAt?: string;
}