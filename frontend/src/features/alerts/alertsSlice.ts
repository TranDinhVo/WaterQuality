import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { alertsAPI } from '@/api';
import type {
  Alert,
  AlertFilters,
  UpdateAlertRequest,
  PaginationParams,
} from '@/types/api.types';

interface AlertsState {
  alerts: Alert[];
  currentAlert: Alert | null;
  total: number;
  page: number;
  limit: number;
  activeCount: number;
  loading: boolean;
  error: string | null;
  filters: AlertFilters;
}

const initialState: AlertsState = {
  alerts: [],
  currentAlert: null,
  total: 0,
  page: 1,
  limit: 20,
  activeCount: 0,
  loading: false,
  error: null,
  filters: {},
};

// Async thunks
export const fetchAlerts = createAsyncThunk(
  'alerts/fetchAlerts',
  async (
    params: { filters?: AlertFilters; pagination?: PaginationParams },
    { rejectWithValue }
  ) => {
    try {
      const response = await alertsAPI.getAll(params.filters, params.pagination);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Lấy danh sách cảnh báo thất bại');
    }
  }
);

export const fetchAlertById = createAsyncThunk(
  'alerts/fetchAlertById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await alertsAPI.getById(id);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Lấy chi tiết cảnh báo thất bại');
    }
  }
);

export const updateAlertStatus = createAsyncThunk(
  'alerts/updateAlertStatus',
  async (params: { id: string; data: UpdateAlertRequest }, { rejectWithValue }) => {
    try {
      const response = await alertsAPI.updateStatus(params.id, params.data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Cập nhật cảnh báo thất bại');
    }
  }
);

export const acknowledgeAlert = createAsyncThunk(
  'alerts/acknowledgeAlert',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await alertsAPI.acknowledge(id);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Xác nhận cảnh báo thất bại');
    }
  }
);

export const resolveAlert = createAsyncThunk(
  'alerts/resolveAlert',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await alertsAPI.resolve(id);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Xử lý cảnh báo thất bại');
    }
  }
);

// Slice
const alertsSlice = createSlice({
  name: 'alerts',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<AlertFilters>) => {
      state.filters = action.payload;
    },
    clearFilters: (state) => {
      state.filters = {};
    },
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentAlert: (state) => {
      state.currentAlert = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch Alerts
    builder
      .addCase(fetchAlerts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAlerts.fulfilled, (state, action) => {
        state.loading = false;
        state.alerts = action.payload.data;
        state.total = action.payload.pagination.total;
        state.page = action.payload.pagination.page;
        state.limit = action.payload.pagination.limit;
        state.activeCount = state.alerts.filter((a) => a.status === 'active').length;
      })
      .addCase(fetchAlerts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch Alert By ID
    builder
      .addCase(fetchAlertById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAlertById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentAlert = action.payload;
      })
      .addCase(fetchAlertById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update Alert Status
    builder
      .addCase(updateAlertStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateAlertStatus.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.alerts.findIndex((a) => a.id === action.payload.id);
        if (index !== -1) {
          state.alerts[index] = action.payload;
        }
        if (state.currentAlert?.id === action.payload.id) {
          state.currentAlert = action.payload;
        }
        state.activeCount = state.alerts.filter((a) => a.status === 'active').length;
      })
      .addCase(updateAlertStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Acknowledge Alert
    builder
      .addCase(acknowledgeAlert.fulfilled, (state, action) => {
        const index = state.alerts.findIndex((a) => a.id === action.payload.id);
        if (index !== -1) {
          state.alerts[index] = action.payload;
        }
        state.activeCount = state.alerts.filter((a) => a.status === 'active').length;
      });

    // Resolve Alert
    builder
      .addCase(resolveAlert.fulfilled, (state, action) => {
        const index = state.alerts.findIndex((a) => a.id === action.payload.id);
        if (index !== -1) {
          state.alerts[index] = action.payload;
        }
        state.activeCount = state.alerts.filter((a) => a.status === 'active').length;
      });
  },
});

export const { setFilters, clearFilters, clearError, clearCurrentAlert } = alertsSlice.actions;
export default alertsSlice.reducer;