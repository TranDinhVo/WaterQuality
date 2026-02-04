import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { waterQualityAPI } from '@/api';
import type {
  WaterQuality,
  WaterQualityFilters,
  CreateWaterQualityRequest,
  PaginationParams,
} from '@/types/api.types';

interface WaterQualityState {
  qualityData: WaterQuality[];
  currentQuality: WaterQuality | null;
  history: WaterQuality[];
  total: number;
  page: number;
  limit: number;
  loading: boolean;
  error: string | null;
  filters: WaterQualityFilters;
}

const initialState: WaterQualityState = {
  qualityData: [],
  currentQuality: null,
  history: [],
  total: 0,
  page: 1,
  limit: 20,
  loading: false,
  error: null,
  filters: {},
};

// Async thunks
export const fetchQualities = createAsyncThunk(
  'waterQuality/fetchQualities',
  async (
    params: { filters?: WaterQualityFilters; pagination?: PaginationParams },
    { rejectWithValue }
  ) => {
    try {
      const response = await waterQualityAPI.getAll(params.filters, params.pagination);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Lấy danh sách chất lượng nước thất bại');
    }
  }
);

export const fetchQualityById = createAsyncThunk(
  'waterQuality/fetchQualityById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await waterQualityAPI.getById(id);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Lấy chi tiết chất lượng nước thất bại');
    }
  }
);

export const createQuality = createAsyncThunk(
  'waterQuality/createQuality',
  async (data: CreateWaterQualityRequest, { rejectWithValue }) => {
    try {
      const response = await waterQualityAPI.create(data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Thêm chỉ số chất lượng thất bại');
    }
  }
);

export const fetchHistory = createAsyncThunk(
  'waterQuality/fetchHistory',
  async (waterSourceId: string, { rejectWithValue }) => {
    try {
      const response = await waterQualityAPI.getHistory(waterSourceId);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Lấy lịch sử chất lượng thất bại');
    }
  }
);

// Slice
const waterQualitySlice = createSlice({
  name: 'waterQuality',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<WaterQualityFilters>) => {
      state.filters = action.payload;
    },
    clearFilters: (state) => {
      state.filters = {};
    },
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentQuality: (state) => {
      state.currentQuality = null;
    },
    clearHistory: (state) => {
      state.history = [];
    },
  },
  extraReducers: (builder) => {
    // Fetch Qualities
    builder
      .addCase(fetchQualities.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchQualities.fulfilled, (state, action) => {
        state.loading = false;
        state.qualityData = action.payload.data;
        state.total = action.payload.pagination.total;
        state.page = action.payload.pagination.page;
        state.limit = action.payload.pagination.limit;
      })
      .addCase(fetchQualities.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch Quality By ID
    builder
      .addCase(fetchQualityById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchQualityById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentQuality = action.payload;
      })
      .addCase(fetchQualityById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create Quality
    builder
      .addCase(createQuality.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createQuality.fulfilled, (state, action) => {
        state.loading = false;
        state.qualityData.unshift(action.payload);
        state.total += 1;
      })
      .addCase(createQuality.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch History
    builder
      .addCase(fetchHistory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.history = action.payload;
      })
      .addCase(fetchHistory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setFilters, clearFilters, clearError, clearCurrentQuality, clearHistory } =
  waterQualitySlice.actions;
export default waterQualitySlice.reducer;