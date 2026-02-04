import axiosInstance from './axios.config';
import type {
  CreateUserRequest,
  UpdateUserRequest,
  UserListResponse,
  UpdateThresholdRequest,
  Threshold,
  User,
  PaginationParams,
} from '@/types/api.types';

// Nested users API
const usersApi = {
  getAll: (
    filters?: { search?: string; role?: string; status?: string; page?: number; limit?: number },
    pagination?: PaginationParams
  ): Promise<UserListResponse> => {
    return axiosInstance.get('/admin/users', {
      params: { ...filters, ...pagination },
    });
  },

  getById: (id: string): Promise<{ data: User }> => {
    return axiosInstance.get(`/admin/users/${id}`);
  },

  create: (data: CreateUserRequest): Promise<{ data: User }> => {
    return axiosInstance.post('/admin/users', data);
  },

  update: (id: string, data: UpdateUserRequest): Promise<{ data: User }> => {
    return axiosInstance.patch(`/admin/users/${id}`, data);
  },

  delete: (id: string): Promise<void> => {
    return axiosInstance.delete(`/admin/users/${id}`);
  },

  lock: (id: string): Promise<{ data: User }> => {
    return axiosInstance.post(`/admin/users/${id}/lock`);
  },

  unlock: (id: string): Promise<{ data: User }> => {
    return axiosInstance.post(`/admin/users/${id}/unlock`);
  },
};

// Nested thresholds API
const thresholdsApi = {
  getAll: (): Promise<{ data: Threshold[] }> => {
    return axiosInstance.get('/admin/thresholds');
  },

  update: (id: string, data: UpdateThresholdRequest): Promise<{ data: Threshold }> => {
    return axiosInstance.patch(`/admin/thresholds/${id}`, data);
  },
};

export const adminApi = {
  // Nested API objects (for existing components)
  users: usersApi,
  thresholds: thresholdsApi,

  // Flat methods (for new components)
  getUsers: usersApi.getAll,
  getUserById: usersApi.getById,
  createUser: usersApi.create,
  updateUser: usersApi.update,
  deleteUser: usersApi.delete,
  getThresholds: thresholdsApi.getAll,
  updateThreshold: thresholdsApi.update,
};

export const adminAPI = adminApi;
export default adminApi;
