import { configureStore } from '@reduxjs/toolkit';
import authReducer from '@/features/auth/authSlice';
import reportsReducer from '@/features/reports/reportsSlice';
import waterSourcesReducer from '@/features/waterSources/waterSourcesSlice';
import waterQualityReducer from '@/features/waterQuality/waterQualitySlice';
import alertsReducer from '@/features/alerts/alertsSlice';
import notificationsReducer from '@/features/notifications/notificationsSlice';
import analyticsReducer from '@/features/analytics/analyticsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    reports: reportsReducer,
    waterSources: waterSourcesReducer,
    waterQuality: waterQualityReducer,
    alerts: alertsReducer,
    notifications: notificationsReducer,
    analytics: analyticsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;