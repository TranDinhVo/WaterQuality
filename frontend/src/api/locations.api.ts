import axiosInstance from './axios.config';
import type { Province, District, Ward } from '@/types/api.types';

export const locationsApi = {
  getProvinces: (): Promise<{ data: Province[] }> => {
    return axiosInstance.get('/locations/provinces');
  },

  getDistricts: (provinceId: string): Promise<{ data: District[] }> => {
    return axiosInstance.get(`/locations/provinces/${provinceId}/districts`);
  },

  getWards: (districtId: string): Promise<{ data: Ward[] }> => {
    return axiosInstance.get(`/locations/districts/${districtId}/wards`);
  },
};

export const locationsAPI = locationsApi;
export default locationsApi;
