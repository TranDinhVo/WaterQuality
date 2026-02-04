import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { reportsApi } from '@/api';
import type { 
  Report, 
  CreateReportRequest, 
  UpdateReportRequest,
  ReportFilters,
  PaginationParams 
} from '@/types/api.types';

interface ReportsState {
  reports: Report[];
  currentReport: Report | null;
  total: number;
  page: number;
  limit: number;
  loading: boolean;
  error: string | null;
  filters: ReportFilters;
}

const initialState: ReportsState = {
  reports: [],
  currentReport: null,
  total: 0,
  page: 1,
  limit: 20,
  loading: false,
  error: null,
  filters: {},
};

// Async thunks
export const fetchReports = createAsyncThunk(
  'reports/fetchReports',
  async (params: { filters?: ReportFilters; pagination?: PaginationParams }, { rejectWithValue }) => {
    try {
      const response = await reportsApi.getReports(params.filters, params.pagination);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Lấy danh sách báo cáo thất bại');
    }
  }
);

export const fetchReportById = createAsyncThunk(
  'reports/fetchReportById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await reportsApi.getReportById(id);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Lấy chi tiết báo cáo thất bại');
    }
  }
);

export const createReport = createAsyncThunk(
  'reports/createReport',
  async (data: CreateReportRequest, { rejectWithValue }) => {
    try {
      const response = await reportsApi.createReport(data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Tạo báo cáo thất bại');
    }
  }
);

export const updateReport = createAsyncThunk(
  'reports/updateReport',
  async (params: { id: string; data: UpdateReportRequest }, { rejectWithValue }) => {
    try {
      const response = await reportsApi.updateReport(params.id, params.data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Cập nhật báo cáo thất bại');
    }
  }
);

export const deleteReport = createAsyncThunk(
  'reports/deleteReport',
  async (id: string, { rejectWithValue }) => {
    try {
      await reportsApi.deleteReport(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Xóa báo cáo thất bại');
    }
  }
);

export const recalculatePriority = createAsyncThunk(
  'reports/recalculatePriority',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await reportsApi.recalculatePriority(id);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Tính lại ưu tiên thất bại');
    }
  }
);

// Slice
const reportsSlice = createSlice({
  name: 'reports',
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = action.payload;
    },
    clearFilters: (state) => {
      state.filters = {};
    },
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentReport: (state) => {
      state.currentReport = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch Reports
    builder
      .addCase(fetchReports.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReports.fulfilled, (state, action) => {
        state.loading = false;
        state.reports = action.payload.data;
        state.total = action.payload.pagination.total;
        state.page = action.payload.pagination.page;
        state.limit = action.payload.pagination.limit;
      })
      .addCase(fetchReports.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch Report By ID
    builder
      .addCase(fetchReportById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReportById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentReport = action.payload;
      })
      .addCase(fetchReportById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create Report
    builder
      .addCase(createReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createReport.fulfilled, (state, action) => {
        state.loading = false;
        state.reports.unshift(action.payload);
        state.total += 1;
      })
      .addCase(createReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update Report
    builder
      .addCase(updateReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateReport.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.reports.findIndex((r) => r.id === action.payload.id);
        if (index !== -1) {
          state.reports[index] = action.payload;
        }
        if (state.currentReport?.id === action.payload.id) {
          state.currentReport = action.payload;
        }
      })
      .addCase(updateReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete Report
    builder
      .addCase(deleteReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteReport.fulfilled, (state, action) => {
        state.loading = false;
        state.reports = state.reports.filter((r) => r.id !== action.payload);
        state.total -= 1;
      })
      .addCase(deleteReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Recalculate Priority
    builder
      .addCase(recalculatePriority.pending, (state) => {
        state.loading = true;
      })
      .addCase(recalculatePriority.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.reports.findIndex((r) => r.id === action.payload.id);
        if (index !== -1) {
          state.reports[index] = action.payload;
        }
        if (state.currentReport?.id === action.payload.id) {
          state.currentReport = action.payload;
        }
      })
      .addCase(recalculatePriority.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setFilters, clearFilters, clearError, clearCurrentReport } = reportsSlice.actions;
export default reportsSlice.reducer;