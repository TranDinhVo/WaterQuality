import React from 'react';
import { Drawer, Menu } from 'antd';
import type { MenuProps } from 'antd';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  DashboardOutlined,
  FileTextOutlined,
  DropboxOutlined,
  ExperimentOutlined,
  AlertOutlined,
  BarChartOutlined,
  SettingOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/hooks/useAuth';

interface MobileMenuProps {
  visible: boolean;
  onClose: () => void;
}

const MobileMenu: React.FC<MobileMenuProps> = ({ visible, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const { hasRole } = useAuth();

  const handleMenuClick = (path: string) => {
    navigate(path);
    onClose();
  };

  const menuItems: MenuProps['items'] = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: t('menu.dashboard'),
      onClick: () => handleMenuClick('/dashboard'),
    },
    {
      key: '/reports',
      icon: <FileTextOutlined />,
      label: t('menu.reports'),
      onClick: () => handleMenuClick('/reports'),
    },
    {
      key: '/water-sources',
      icon: <DropboxOutlined />,
      label: t('menu.waterSources'),
      onClick: () => handleMenuClick('/water-sources'),
    },
    {
      key: '/water-quality',
      icon: <ExperimentOutlined />,
      label: t('menu.waterQuality'),
      onClick: () => handleMenuClick('/water-quality'),
    },
    {
      key: '/alerts',
      icon: <AlertOutlined />,
      label: t('menu.alerts'),
      onClick: () => handleMenuClick('/alerts'),
    },
    ...(hasRole(['agency', 'admin'])
      ? [
          {
            key: '/analytics',
            icon: <BarChartOutlined />,
            label: t('menu.analytics'),
            onClick: () => handleMenuClick('/analytics'),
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
                onClick: () => handleMenuClick('/admin/users'),
              },
              {
                key: '/admin/thresholds',
                label: t('menu.thresholds'),
                onClick: () => handleMenuClick('/admin/thresholds'),
              },
            ],
          },
        ]
      : []),
  ];

  return (
    <Drawer
      title="Menu"
      placement="left"
      onClose={onClose}
      open={visible}
      width={280}
    >
      <Menu
        mode="inline"
        selectedKeys={[location.pathname]}
        items={menuItems}
        style={{ border: 'none' }}
      />
    </Drawer>
  );
};

export default MobileMenu;