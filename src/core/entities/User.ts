export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  roleId: string;
  roleName?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserProfile extends User {
  avatar?: string;
  address?: string;
  dateOfBirth?: string;
}