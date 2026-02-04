import axiosInstance from './axios.config';
import type { DashboardData, AnalyticsTrend, AnalyticsFilters } from '@/types/api.types';

export const analyticsApi = {
  getDashboard: (): Promise<{ data: DashboardData }> => {
    return axiosInstance.get('/analytics/dashboard');
  },

  getTrends: (filters?: AnalyticsFilters): Promise<{ data: AnalyticsTrend }> => {
    return axiosInstance.get('/analytics/trends', { params: filters });
  },
};

export const analyticsAPI = analyticsApi;
export default analyticsApi;
