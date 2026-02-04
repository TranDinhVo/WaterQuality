import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { notificationsAPI } from '@/api';
import type { Notification, PaginationParams } from '@/types/api.types';

interface NotificationsState {
  notifications: Notification[];
  unreadCount: number;
  total: number;
  page: number;
  limit: number;
  loading: boolean;
  error: string | null;
}

const initialState: NotificationsState = {
  notifications: [],
  unreadCount: 0,
  total: 0,
  page: 1,
  limit: 20,
  loading: false,
  error: null,
};

// Async thunks
export const fetchNotifications = createAsyncThunk(
  'notifications/fetchNotifications',
  async (pagination: PaginationParams | undefined, { rejectWithValue }) => {
    try {
      const response = await notificationsAPI.getAll(pagination);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Lấy thông báo thất bại');
    }
  }
);

export const fetchUnreadCount = createAsyncThunk(
  'notifications/fetchUnreadCount',
  async (_, { rejectWithValue }) => {
    try {
      const response = await notificationsAPI.getUnreadCount();
      return response.data.count;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Lấy số thông báo thất bại');
    }
  }
);

export const markAsRead = createAsyncThunk(
  'notifications/markAsRead',
  async (id: string, { rejectWithValue }) => {
    try {
      await notificationsAPI.markAsRead(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Đánh dấu đã đọc thất bại');
    }
  }
);

export const markAllAsRead = createAsyncThunk(
  'notifications/markAllAsRead',
  async (_, { rejectWithValue }) => {
    try {
      await notificationsAPI.markAllAsRead();
      return null;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Đánh dấu tất cả thất bại');
    }
  }
);

// Slice
const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    addNotification: (state, action) => {
      state.notifications.unshift(action.payload);
      state.unreadCount += 1;
      state.total += 1;
    },
  },
  extraReducers: (builder) => {
    // Fetch Notifications
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        const payload = action.payload as any;
        
        // Handle different possible response structures
        if (Array.isArray(payload)) {
            state.notifications = payload;
        } else if (Array.isArray(payload?.data)) {
            state.notifications = payload.data;
        } else if (Array.isArray(payload?.items)) {
            state.notifications = payload.items;
        } else if (Array.isArray(payload?.data?.items)) {
            state.notifications = payload.data.items;
        } else {
            state.notifications = [];
        }
        
        state.total = payload.pagination?.total || payload.data?.pagination?.total || 0;
        state.page = payload.pagination?.page || payload.data?.pagination?.page || 1;
        state.limit = payload.pagination?.limit || payload.data?.pagination?.limit || 20;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch Unread Count
    builder
      .addCase(fetchUnreadCount.fulfilled, (state, action) => {
        state.unreadCount = action.payload;
      });

    // Mark As Read
    builder
      .addCase(markAsRead.fulfilled, (state, action) => {
        const notification = state.notifications.find((n) => n.id === action.payload);
        if (notification && !notification.is_read) {
          notification.is_read = true;
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      });

    // Mark All As Read
    builder
      .addCase(markAllAsRead.fulfilled, (state) => {
        state.notifications.forEach((n) => {
          n.is_read = true;
        });
        state.unreadCount = 0;
      });
  },
});

export const { clearError, addNotification } = notificationsSlice.actions;
export default notificationsSlice.reducer;