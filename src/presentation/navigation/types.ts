export type RootStackParamList = {
  Splash: undefined;
  Onboarding1: undefined;
  Onboarding2: undefined;
  Onboarding3: undefined;
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  SignatureScreen: undefined;
  OtpScreen: { 
    email: string; 
    registerData: {
      email: string;
      password: string;
      name: string;
      phone: string;
      roleId: string;
      roleName?: string;
    };
  };
  Home: undefined;
  Attendance: undefined;
  NewAttendance: undefined;
  ChangePassword: undefined;
  Leave: undefined;
  NewLeaveRequest: undefined;
  Reimbursement: undefined;
  NewReimbursement: undefined;
  ReimbursementDetail: { reimbursementId: string };
};