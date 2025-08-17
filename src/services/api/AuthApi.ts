import axios from 'axios';
import { config } from '../../config';
import { URL_LOGIN, URL_REGISTER, URL_REQUEST_OTP, URL_VERIFY_OTP } from '../../services/UrlPathConstant';
import { RegisterRequest, RegisterResponse, LoginRequest, LoginResponse } from '../../model/Auth';

export const LoginApi = async (payload: LoginRequest): Promise<LoginResponse> => {
  const url = `${config.apiUrlGHRIS}${URL_LOGIN}`;

  const response = await axios.post<LoginResponse>(
    url,
    payload,
    { timeout: config.apiTimeout }
  );
  return response.data;
};

export const RegisterApi = async (
  payload: RegisterRequest,
  signatureImagePath?: string
): Promise<RegisterResponse> => {
  const url = `${config.apiUrlGHRIS}${URL_REGISTER}`;
  const formData = new FormData();

  // Tambahkan semua field register ke FormData
  Object.entries(payload).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, value);
    }
  });

  if (signatureImagePath) {
    formData.append('UserSignPath', {
      uri: 'file://' + signatureImagePath,
      type: 'image/png',
      name: signatureImagePath.split('/').pop() || 'signature.png',
    } as any);
  }

  const response = await axios.post<RegisterResponse>(
    url,
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: config.apiTimeout,
    }
  );
  return response.data;
};

// Request OTP
export const RequestOtpApi = async (email: string) => {
  const url = `${config.apiUrlGHRIS}${URL_REQUEST_OTP}`;
  return axios.post(url, { UserEmail: email }, { timeout: config.apiTimeout });
};

// Verify OTP
export const VerifyOtpApi = async (email: string, otp: string) => {
  const url = `${config.apiUrlGHRIS}${URL_VERIFY_OTP}`;
  return axios.post(url, { UserEmail: email, otp }, { timeout: config.apiTimeout });
};

