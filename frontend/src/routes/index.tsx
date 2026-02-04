import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoadingScreen from '@/components/common/LoadingScreen/LoadingScreen';
import PrivateRoute from './PrivateRoute';
import RoleRoute from './RoleRoute';

// Layouts
import MainLayout from '@/layouts/MainLayout/MainLayout';
import AuthLayout from '@/layouts/AuthLayout/AuthLayout';

// Lazy load all pages
const Login = lazy(() => import('@/features/auth/Login/Login'));
const Register = lazy(() => import('@/features/auth/Register/Register'));
const Dashboard = lazy(() => import('@/features/dashboard/Dashboard'));
const ReportList = lazy(() => import('@/features/reports/ReportList/ReportList'));
const ReportDetail = lazy(() => import('@/features/reports/ReportDetail/ReportDetail'));
const CreateReport = lazy(() => import('@/features/reports/CreateReport/CreateReport'));
const SourceList = lazy(() => import('@/features/waterSources/SourceList/SourceList'));
const SourceDetail = lazy(() => import('@/features/waterSources/SourceDetail/SourceDetail'));
const SourceMap = lazy(() => import('@/features/waterSources/SourceMap/SourceMap'));
const QualityList = lazy(() => import('@/features/waterQuality/QualityList/QualityList'));
const InputQuality = lazy(() => import('@/features/waterQuality/InputQuality/InputQuality'));
const QualityHistory = lazy(() => import('@/features/waterQuality/QualityHistory/QualityHistory'));
const AlertList = lazy(() => import('@/features/alerts/AlertList/AlertList'));
const Analytics = lazy(() => import('@/features/analytics/Analytics/Analytics'));
const UserManagement = lazy(() => import('@/features/admin/UserManagement/UserManagement'));
const ThresholdManagement = lazy(() => import('@/features/admin/ThresholdManagement/ThresholdManagement'));
const Profile = lazy(() => import('@/features/profile/Profile/Profile'));
const Settings = lazy(() => import('@/features/settings/Settings'));
const NotificationPage = lazy(() => import('@/features/notifications/NotificationPage/NotificationPage'));

const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        {/* Auth Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* Protected Routes */}
        <Route element={<PrivateRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/reports" element={<ReportList />} />
            <Route path="/reports/new" element={<CreateReport />} />
            <Route path="/reports/:id" element={<ReportDetail />} />
            <Route path="/water-sources" element={<SourceList />} />
            <Route path="/water-sources/map" element={<SourceMap />} />
            <Route path="/water-sources/:id" element={<SourceDetail />} />
            <Route path="/water-quality" element={<QualityList />} />
            <Route 
              path="/water-quality/input" 
              element={
                <RoleRoute allowedRoles={['agency', 'admin']}>
                  <InputQuality />
                </RoleRoute>
              } 
            />
            <Route path="/water-quality/history/:waterSourceId" element={<QualityHistory />} />
            <Route path="/alerts" element={<AlertList />} />
            <Route 
              path="/analytics" 
              element={
                <RoleRoute allowedRoles={['agency', 'admin']}>
                  <Analytics />
                </RoleRoute>
              } 
            />
            <Route 
              path="/admin/users" 
              element={
                <RoleRoute allowedRoles={['admin']}>
                  <UserManagement />
                </RoleRoute>
              } 
            />
            <Route 
              path="/admin/thresholds" 
              element={
                <RoleRoute allowedRoles={['admin']}>
                  <ThresholdManagement />
                </RoleRoute>
              } 
            />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/notifications" element={<NotificationPage />} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;