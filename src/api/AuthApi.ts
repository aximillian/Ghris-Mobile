import axios from 'axios';
import { config } from '../config';
import { URL_LOGIN, URL_REGISTER } from '../services/UrlPathConstant';
import { RegisterRequest, RegisterResponse, LoginRequest, LoginResponse } from '../model/Auth';

export const LoginApi = async (payload: LoginRequest): Promise<LoginResponse> => {
  const url = `${config.apiUrlGHRIS}${URL_LOGIN}`;
  console.log('LOGIN URL:', url);
  console.log('LOGIN PAYLOAD:', payload);
  console.log('Config.SERVER_URL_API:', config.apiUrlGHRIS);

  const response = await axios.post<LoginResponse>(
    url,
    payload,
    { timeout: config.apiTimeout }
  );
  return response.data;
};

export const RegisterApi = async (payload: RegisterRequest): Promise<RegisterResponse> => {
  const url = `${config.apiUrlGHRIS}${URL_REGISTER}`;
  console.log('REGISTER URL:', url);
  console.log('REGISTER PAYLOAD:', payload);
  console.log('Config.SERVER_URL_API:', config.apiUrlGHRIS);

  const response = await axios.post<RegisterResponse>(
    url,
    payload,
    { timeout: config.apiTimeout }
  );
  return response.data;
};


