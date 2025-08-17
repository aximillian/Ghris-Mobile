export type RootStackParamList = {
  Splash: undefined;
  Onboarding1: undefined;
  Onboarding2: undefined;
  Onboarding3: undefined;
  Login: undefined;
  Register: undefined;
  SignatureScreen: undefined;
  OtpScreen: { email: string; payload: any; signatureImage: string | null };
  Home: undefined;
};