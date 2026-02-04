import axiosInstance from './axios.config';
import type {
  WaterSourceFilters,
  CreateWaterSourceRequest,
  UpdateWaterSourceRequest,
  WaterSourceListResponse,
  WaterSourceDetailResponse,
  NearbySourcesRequest,
  PaginationParams,
} from '@/types/api.types';

export const waterSourcesApi = {
  getAll: (
    filters?: WaterSourceFilters & { search?: string },
    pagination?: PaginationParams
  ): Promise<WaterSourceListResponse> => {
    return axiosInstance.get('/water-sources', {
      params: { ...filters, ...pagination },
    });
  },

  getById: (id: string): Promise<WaterSourceDetailResponse> => {
    return axiosInstance.get(`/water-sources/${id}`);
  },

  create: (data: CreateWaterSourceRequest): Promise<WaterSourceDetailResponse> => {
    return axiosInstance.post('/water-sources', data);
  },

  update: (id: string, data: UpdateWaterSourceRequest): Promise<WaterSourceDetailResponse> => {
    return axiosInstance.patch(`/water-sources/${id}`, data);
  },

  delete: (id: string): Promise<void> => {
    return axiosInstance.delete(`/water-sources/${id}`);
  },

  getNearby: (params: NearbySourcesRequest): Promise<WaterSourceListResponse> => {
    return axiosInstance.get('/water-sources/nearby', { params });
  },
};

export const waterSourcesAPI = waterSourcesApi;
export default waterSourcesApi;
