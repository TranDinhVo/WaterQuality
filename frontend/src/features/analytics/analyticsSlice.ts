import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { analyticsAPI } from '@/api';
import type { DashboardData, AnalyticsTrend, AnalyticsFilters } from '@/types/api.types';

interface AnalyticsState {
  dashboardData: DashboardData | null;
  trends: AnalyticsTrend | null;
  loading: boolean;
  error: string | null;
}

const initialState: AnalyticsState = {
  dashboardData: null,
  trends: null,
  loading: false,
  error: null,
};

// Async thunks
export const fetchDashboard = createAsyncThunk(
  'analytics/fetchDashboard',
  async (_, { rejectWithValue }) => {
    try {
      const response = await analyticsAPI.getDashboard();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Lấy dữ liệu dashboard thất bại');
    }
  }
);

export const fetchTrends = createAsyncThunk(
  'analytics/fetchTrends',
  async (filters: AnalyticsFilters | undefined, { rejectWithValue }) => {
    try {
      const response = await analyticsAPI.getTrends(filters);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Lấy dữ liệu xu hướng thất bại');
    }
  }
);

// Slice
const analyticsSlice = createSlice({
  name: 'analytics',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearDashboard: (state) => {
      state.dashboardData = null;
    },
    clearTrends: (state) => {
      state.trends = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch Dashboard
    builder
      .addCase(fetchDashboard.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboard.fulfilled, (state, action) => {
        state.loading = false;
        state.dashboardData = action.payload;
      })
      .addCase(fetchDashboard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch Trends
    builder
      .addCase(fetchTrends.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTrends.fulfilled, (state, action) => {
        state.loading = false;
        state.trends = action.payload;
      })
      .addCase(fetchTrends.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearDashboard, clearTrends } = analyticsSlice.actions;
export default analyticsSlice.reducer;