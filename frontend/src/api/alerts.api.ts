import axiosInstance from './axios.config';
import type {
  AlertFilters,
  AlertListResponse,
  AlertDetailResponse,
  UpdateAlertRequest,
  PaginationParams,
} from '@/types/api.types';

export const alertsApi = {
  getAll: (
    filters?: AlertFilters,
    pagination?: PaginationParams
  ): Promise<AlertListResponse> => {
    return axiosInstance.get('/alerts', {
      params: { ...filters, ...pagination },
    });
  },

  getById: (id: string): Promise<AlertDetailResponse> => {
    return axiosInstance.get(`/alerts/${id}`);
  },

  updateStatus: (id: string, data: UpdateAlertRequest): Promise<AlertDetailResponse> => {
    return axiosInstance.put(`/alerts/${id}/status`, data);
  },

  update: (id: string, data: UpdateAlertRequest): Promise<AlertDetailResponse> => {
    return axiosInstance.put(`/alerts/${id}/status`, data);
  },

  acknowledge: (id: string): Promise<AlertDetailResponse> => {
    return axiosInstance.post(`/alerts/${id}/acknowledge`);
  },

  resolve: (id: string): Promise<AlertDetailResponse> => {
    return axiosInstance.post(`/alerts/${id}/resolve`);
  },
};

export const alertsAPI = alertsApi;
export default alertsApi;
