export interface LoginRequestDTO {
  UserEmail: string;
  UserPassword: string;
  rememberMe?: boolean;
}

export interface RegisterRequestDTO {
  UserEmail: string;
  UserPassword: string;
  UserName: string;
  UserPhoneNo?: string;
  RoleName: string;
  UserGender?: number;
  UserAddress?: string;
  UserProfilePath?: string | null;
  UserSignPath?: string | null;
}

export interface AuthResponseDTO {
  success: boolean;
  message: string;
  data: {
    user: {
      id: string;
      email: string;
      name: string;
      phone?: string;
      roleId: string;
      roleName?: string;
    };
    token: string;
    refreshToken: string;
    expiresIn: number;
  };
}

export interface OtpRequestDTO {
  email: string;
  otp: string;
}

export interface OtpResponseDTO {
  success: boolean;
  message: string;
}

export interface ChangePasswordRequestDTO {
  oldPassword: string;
  newPassword: string;
}

export interface ChangePasswordResponseDTO {
  success: boolean;
  message: string;
}