import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, Button } from 'antd';
import type { MenuProps } from 'antd';
import styles from './MainLayout.module.scss';
import {
  DashboardOutlined,
  FileTextOutlined,
  DropboxOutlined,
  ExperimentOutlined,
  AlertOutlined,
  BarChartOutlined,
  SettingOutlined,
  UserOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/hooks/useAuth';
import logoImage from '@/assets/images/logo.png';

const { Sider } = Layout;

interface SidebarProps {
  collapsed: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ collapsed }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const { hasRole, logout, user } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems: MenuProps['items'] = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: t('menu.dashboard'),
      onClick: () => navigate('/dashboard'),
    },
    {
      key: '/reports',
      icon: <FileTextOutlined />,
      label: t('menu.reports'),
      onClick: () => navigate('/reports'),
    },
    {
      key: '/water-sources',
      icon: <DropboxOutlined />,
      label: t('menu.waterSources'),
      children: [
        {
          key: '/water-sources/list',
          label: t('common.list'),
          onClick: () => navigate('/water-sources'),
        },
        {
          key: '/water-sources/map',
          label: t('waterSources.mapView'),
          onClick: () => navigate('/water-sources/map'),
        },
      ],
    },
    {
      key: '/water-quality',
      icon: <ExperimentOutlined />,
      label: t('menu.waterQuality'),
      onClick: () => navigate('/water-quality'),
    },
    {
      key: '/alerts',
      icon: <AlertOutlined />,
      label: t('menu.alerts'),
      onClick: () => navigate('/alerts'),
    },
    ...(hasRole(['agency', 'admin'])
      ? [
          {
            key: '/analytics',
            icon: <BarChartOutlined />,
            label: t('menu.analytics'),
            onClick: () => navigate('/analytics'),
          },
        ]
      : []),
    ...(hasRole('admin')
      ? [
          {
            key: 'admin',
            icon: <SettingOutlined />,
            label: t('menu.admin'),
            children: [
              {
                key: '/admin/users',
                label: t('menu.users'),
                icon: <UserOutlined />,
                onClick: () => navigate('/admin/users'),
              },
              {
                key: '/admin/thresholds',
                label: t('menu.thresholds'),
                onClick: () => navigate('/admin/thresholds'),
              },
            ],
          },
        ]
      : []),
  ];

  // Get current selected keys
  let selectedKey = location.pathname;
  if (location.pathname.startsWith('/reports')) {
    selectedKey = '/reports';
  } else if (location.pathname === '/water-sources') {
    // Main water sources list page
    selectedKey = '/water-sources/list';
  } else if (location.pathname === '/water-sources/map') {
    selectedKey = '/water-sources/map';
  } else if (location.pathname.startsWith('/water-sources/')) {
    // Detail pages - highlight the parent menu item
    selectedKey = '/water-sources';
  } else if (location.pathname.startsWith('/water-quality')) {
    selectedKey = '/water-quality';
  }

  const selectedKeys = [selectedKey];
  const openKeys = location.pathname.startsWith('/admin') ? ['admin'] : ['/water-sources'];

  return (
    <Sider 
      trigger={null} 
      collapsible 
      collapsed={collapsed}
      className={styles.siteSider} // Applied directly to Sider
      width={256}
    >
      {/* Logo */}
      <div className={`${styles.logo} ${collapsed ? styles.collapsed : ''}`}>
        <img src={logoImage} alt="Logo" className={styles.logoImg} />
        {!collapsed && (
          <span className={styles.logoText}>
            {t('menu.waterQuality')}
          </span>
        )}
      </div>
      
      {/* Menu */}
      <Menu
        theme="dark"
        mode="inline"
        selectedKeys={selectedKeys}
        defaultOpenKeys={openKeys}
        items={menuItems}
        className={styles.sidebarMenu}
      />

      {/* Footer */}
      <div className={`${styles.sidebarFooter} ${collapsed ? styles.collapsed : ''}`}>
        {!collapsed && user && (
          <div className={styles.userProfile}>
            <UserOutlined />
            <span>
              {user.full_name || user.email}
            </span>
          </div>
        )}
        <Button
          type="text"
          danger
          icon={<LogoutOutlined />}
          onClick={handleLogout}
          block
          className={styles.logoutBtn}
        >
          {!collapsed && t('auth.logout')}
        </Button>
      </div>
    </Sider>
  );
};

export default Sidebar;