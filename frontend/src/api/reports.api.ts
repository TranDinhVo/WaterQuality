import axiosInstance from './axios.config';
import type {
  ReportFilters,
  CreateReportRequest,
  UpdateReportRequest,
  ReportListResponse,
  ReportDetailResponse,
  PaginationParams,
} from '@/types/api.types';

export const reportsApi = {
  getAll: (
    filters?: ReportFilters & { search?: string },
    pagination?: PaginationParams
  ): Promise<ReportListResponse> => {
    return axiosInstance.get('/reports', {
      params: { ...filters, ...pagination },
    });
  },

  getReports: (
    filters?: ReportFilters,
    pagination?: PaginationParams
  ): Promise<ReportListResponse> => {
    return axiosInstance.get('/reports', {
      params: { ...filters, ...pagination },
    });
  },

  getReportById: (id: string): Promise<ReportDetailResponse> => {
    return axiosInstance.get(`/reports/${id}`);
  },

  getById: (id: string): Promise<ReportDetailResponse> => {
    return axiosInstance.get(`/reports/${id}`);
  },

  create: (data: CreateReportRequest | FormData): Promise<ReportDetailResponse> => {
    return axiosInstance.post('/reports', data);
  },

  createReport: (data: CreateReportRequest | FormData): Promise<ReportDetailResponse> => {
    return axiosInstance.post('/reports', data);
  },

  updateReport: (id: string, data: UpdateReportRequest | FormData): Promise<ReportDetailResponse> => {
    return axiosInstance.put(`/reports/${id}`, data);
  },

  update: (id: string, data: UpdateReportRequest | FormData): Promise<ReportDetailResponse> => {
    return axiosInstance.put(`/reports/${id}`, data);
  },

  deleteReport: (id: string): Promise<void> => {
    return axiosInstance.delete(`/reports/${id}`);
  },

  delete: (id: string): Promise<void> => {
    return axiosInstance.delete(`/reports/${id}`);
  },

  recalculatePriority: (id: string): Promise<ReportDetailResponse> => {
    return axiosInstance.post(`/reports/${id}/recalculate-priority`);
  },

  getHistory: (id: string): Promise<any> => {
    return axiosInstance.get(`/reports/${id}/history`);
  },
};

export const reportsAPI = reportsApi;
export default reportsApi;
