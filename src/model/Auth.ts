export interface LoginRequest {
  UserEmail: string;
  UserPassword: string;
  rememberMe: boolean;
}

export interface LoginResponse {
  message: string;
  token: string;
}

export interface RegisterRequest {
  UserName: string;
  UserEmail: string;
  UserPassword: string;
  UserSignPath: string | null;
  UserProfilePath: string | null;
  UserPhoneNo: string;
  UserAddress: string;
  UserGender: number;
  RoleName: string;
}

export interface RegisterResponse {
  message: string;
  user: {
    UserId: string;
    UserName: string;
    UserEmail: string;
    RoleId: string;
    UserPhoneNo: string;
    UserAddress: string;
    UserSignPath: string | null;
    UserProfilePath: string | null;
    UserGender: boolean;
    ApprovedBy: string | null;
    IsActive: boolean;
  };
}


