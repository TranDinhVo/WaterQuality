import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { waterSourcesAPI } from '@/api';
import type {
  WaterSource,
  WaterSourceFilters,
  CreateWaterSourceRequest,
  UpdateWaterSourceRequest,
  PaginationParams,
} from '@/types/api.types';

interface WaterSourcesState {
  sources: WaterSource[];
  currentSource: WaterSource | null;
  total: number;
  page: number;
  limit: number;
  loading: boolean;
  error: string | null;
  filters: WaterSourceFilters;
}

const initialState: WaterSourcesState = {
  sources: [],
  currentSource: null,
  total: 0,
  page: 1,
  limit: 20,
  loading: false,
  error: null,
  filters: {},
};

// Async thunks
export const fetchSources = createAsyncThunk(
  'waterSources/fetchSources',
  async (
    params: { filters?: WaterSourceFilters & { search?: string }; pagination?: PaginationParams },
    { rejectWithValue }
  ) => {
    try {
      const response = await waterSourcesAPI.getAll(params.filters, params.pagination);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Lấy danh sách nguồn nước thất bại');
    }
  }
);

export const fetchSourceById = createAsyncThunk(
  'waterSources/fetchSourceById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await waterSourcesAPI.getById(id);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Lấy chi tiết nguồn nước thất bại');
    }
  }
);

export const createSource = createAsyncThunk(
  'waterSources/createSource',
  async (data: CreateWaterSourceRequest, { rejectWithValue }) => {
    try {
      const response = await waterSourcesAPI.create(data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Tạo nguồn nước thất bại');
    }
  }
);

export const updateSource = createAsyncThunk(
  'waterSources/updateSource',
  async (params: { id: string; data: UpdateWaterSourceRequest }, { rejectWithValue }) => {
    try {
      const response = await waterSourcesAPI.update(params.id, params.data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Cập nhật nguồn nước thất bại');
    }
  }
);

export const deleteSource = createAsyncThunk(
  'waterSources/deleteSource',
  async (id: string, { rejectWithValue }) => {
    try {
      await waterSourcesAPI.delete(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Xóa nguồn nước thất bại');
    }
  }
);

// Slice
const waterSourcesSlice = createSlice({
  name: 'waterSources',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<WaterSourceFilters>) => {
      state.filters = action.payload;
    },
    clearFilters: (state) => {
      state.filters = {};
    },
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentSource: (state) => {
      state.currentSource = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch Sources
    builder
      .addCase(fetchSources.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSources.fulfilled, (state, action) => {
        state.loading = false;
        state.sources = action.payload.data;
        state.total = action.payload.pagination.total;
        state.page = action.payload.pagination.page;
        state.limit = action.payload.pagination.limit;
      })
      .addCase(fetchSources.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch Source By ID
    builder
      .addCase(fetchSourceById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSourceById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentSource = action.payload;
      })
      .addCase(fetchSourceById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create Source
    builder
      .addCase(createSource.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createSource.fulfilled, (state, action) => {
        state.loading = false;
        state.sources.unshift(action.payload);
        state.total += 1;
      })
      .addCase(createSource.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update Source
    builder
      .addCase(updateSource.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateSource.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.sources.findIndex((s) => s.id === action.payload.id);
        if (index !== -1) {
          state.sources[index] = action.payload;
        }
        if (state.currentSource?.id === action.payload.id) {
          state.currentSource = action.payload;
        }
      })
      .addCase(updateSource.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete Source
    builder
      .addCase(deleteSource.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteSource.fulfilled, (state, action) => {
        state.loading = false;
        state.sources = state.sources.filter((s) => s.id !== action.payload);
        state.total -= 1;
      })
      .addCase(deleteSource.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setFilters, clearFilters, clearError, clearCurrentSource } = waterSourcesSlice.actions;
export default waterSourcesSlice.reducer;