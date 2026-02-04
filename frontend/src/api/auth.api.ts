import axiosInstance from './axios.config';
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  RefreshTokenRequest,
  RefreshTokenResponse,
} from '@/types/api.types';

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export const authApi = {
  login: (data: LoginRequest): Promise<LoginResponse> => {
    return axiosInstance.post('/auth/login', data);
  },

  register: (data: RegisterRequest): Promise<RegisterResponse> => {
    return axiosInstance.post('/auth/register', data);
  },

  logout: (): Promise<void> => {
    return axiosInstance.post('/auth/logout');
  },

  getCurrentUser: (): Promise<{ data: { user: any } }> => {
    return axiosInstance.get('/auth/me');
  },

  changePassword: (data: ChangePasswordRequest): Promise<void> => {
    return axiosInstance.put('/users/password', data);
  },

  refreshToken: (data: RefreshTokenRequest): Promise<RefreshTokenResponse> => {
    return axiosInstance.post('/auth/refresh', data);
  },

  getProfile: (): Promise<any> => {
    return axiosInstance.get('/users/profile');
  },

  updateProfile: (data: { fullName?: string; phone?: string; avatarUrl?: string }): Promise<any> => {
    return axiosInstance.put('/users/profile', data);
  },
};

export const authAPI = authApi;
export default authApi;
