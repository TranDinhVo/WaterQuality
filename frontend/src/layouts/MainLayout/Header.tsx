import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout, Button, Dropdown, Badge, Avatar, Space } from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  BellOutlined,
  UserOutlined,
  LogoutOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import type { MenuProps } from 'antd';
import { useAuth } from '@/hooks/useAuth';
import { useNotifications } from '@/hooks/useNotifications';
import NotificationList from '@/features/notifications/NotificationList/NotificationList';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from '@/components/common/LanguageSwitcher';
import styles from './MainLayout.module.scss';

const { Header: AntHeader } = Layout;

interface HeaderProps {
  collapsed: boolean;
  onToggle: () => void;
}

const Header: React.FC<HeaderProps> = ({ collapsed, onToggle }) => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const [notificationVisible, setNotificationVisible] = React.useState(false);

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: t('menu.profile'),
      onClick: () => navigate('/profile'),
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: t('menu.settings'),
      onClick: () => navigate('/settings'),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: t('auth.logout'),
      onClick: logout,
      danger: true,
    },
  ];

  return (
    <AntHeader className={styles.siteHeader}>
      <div className={styles.headerLeft}>
        <Button
          type="text"
          icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={onToggle}
          className={styles.triggerBtn}
        />
      </div>

      <div className={styles.headerRight}>
        <Space size="large">
          {/* Language Switcher */}
          <LanguageSwitcher />

          {/* Notifications */}
          <Dropdown
            open={notificationVisible}
            onOpenChange={setNotificationVisible}
            popupRender={() => <NotificationList />}
            trigger={['click']}
            placement="bottomRight"
          >
            <Badge count={unreadCount} offset={[-5, 5]}>
              <Button 
                type="text" 
                icon={<BellOutlined />} 
                className={styles.notificationBtn}
              />
            </Badge>
          </Dropdown>

          {/* User Menu */}
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <div className={styles.userInfo}>
              <Avatar 
                icon={<UserOutlined />} 
                src={(user as any)?.avatarUrl || user?.avatar_url}
              />
              <span className={styles.userName}>{user?.full_name}</span>
            </div>
          </Dropdown>
        </Space>
      </div>
    </AntHeader>
  );
};

export default Header;