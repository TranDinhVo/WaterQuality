import axiosInstance from './axios.config';

export interface Subscription {
  id: string;
  water_source_id: string;
  water_source_name: string;
  notify_alert: boolean;
  notify_quality_change: boolean;
}

export const subscriptionsAPI = {
  getMySubscriptions: (): Promise<{ data: Subscription[] }> => {
    return axiosInstance.get('/subscriptions');
  },

  subscribe: (waterSourceId: string): Promise<any> => {
    return axiosInstance.post('/subscriptions', { waterSourceId });
  },

  unsubscribe: (waterSourceId: string): Promise<any> => {
    return axiosInstance.delete(`/subscriptions/${waterSourceId}`);
  },
};
