import axiosInstance from './axios.config';
import type {
  WaterQualityFilters,
  CreateWaterQualityRequest,
  WaterQualityListResponse,
  WaterQualityDetailResponse,
  QualityHistoryResponse,
  PaginationParams,
} from '@/types/api.types';

export const waterQualityApi = {
  getAll: (
    filters?: WaterQualityFilters,
    pagination?: PaginationParams
  ): Promise<WaterQualityListResponse> => {
    return axiosInstance.get('/water-quality/search', {
      params: { ...filters, ...pagination },
    });
  },

  getById: (id: string): Promise<WaterQualityDetailResponse> => {
    return axiosInstance.get(`/water-quality/${id}`);
  },

  create: (data: CreateWaterQualityRequest): Promise<WaterQualityDetailResponse> => {
    return axiosInstance.post('/water-quality', data);
  },

  getHistory: (waterSourceId: string, params?: any): Promise<QualityHistoryResponse> => {
    return axiosInstance.get(`/water-quality/history/${waterSourceId}`, { params });
  },
};

export const waterQualityAPI = waterQualityApi;
export default waterQualityApi;
