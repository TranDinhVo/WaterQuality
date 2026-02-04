import React from 'react';
import { List, Badge, Button, Empty, Typography } from 'antd';
import { BellOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useNotifications } from '@/hooks/useNotifications';
import { formatRelativeTime } from '@/utils/formatters';
import styles from './NotificationList.module.scss';

const { Text } = Typography;

interface NotificationListProps {
  isFullPage?: boolean;
}

const NotificationList: React.FC<NotificationListProps> = ({ isFullPage = false }) => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  
  // Use try-catch to prevent crashes
  let notifications: any[] = [];
  let unreadCount = 0;
  let markAsRead: (id: string) => void = () => {};
  let markAllAsRead: () => void = () => {};
  
  try {
    const notificationData = useNotifications();
    notifications = notificationData.notifications || [];
    unreadCount = notificationData.unreadCount || 0;
    markAsRead = notificationData.markAsRead;
    markAllAsRead = notificationData.markAllAsRead;
  } catch (error) {
    console.error('Error loading notifications:', error);
  }
  
  const handleNotificationClick = (notification: any) => {
    try {
      if (!notification.is_read) {
        markAsRead(notification.id);
      }
      
      // Navigate based on related_type and related_id
      if (notification.related_type === 'report' && notification.related_id) {
        navigate(`/reports/${notification.related_id}`);
      } else if (notification.related_type === 'alert' && notification.related_id) {
        navigate(`/alerts/${notification.related_id}`);
      } else if (notification.related_type === 'water_source' && notification.related_id) {
        navigate(`/water-sources/${notification.related_id}`);
      }
      // Fallback for old data format
      else if (notification.data?.reportId) {
        navigate(`/reports/${notification.data.reportId}`);
      } else if (notification.data?.alertId) {
        navigate(`/alerts/${notification.data.alertId}`);
      }
    } catch (error) {
      console.error('Error handling notification click:', error);
    }
  };

  const getTypeIcon = (type: string) => {
    const icons: Record<string, React.ReactNode> = {
      report: <BellOutlined style={{ color: '#1890ff' }} />,
      alert: <BellOutlined style={{ color: '#ff4d4f' }} />,
      quality: <BellOutlined style={{ color: '#52c41a' }} />,
    };
    return icons[type] || <BellOutlined />;
  };

  if (!notifications) return null;

  return (
    <div className={styles.notificationList}>
      <div className={styles.notificationHeader}>
        <div className={styles.headerLeft}>
          <BellOutlined />
          <span>{t('notifications.title', 'Notifications')}</span>
          {unreadCount > 0 && (
            <Badge count={unreadCount} style={{ marginLeft: 8 }} />
          )}
        </div>
        {unreadCount > 0 && (
          <Button
            type="link"
            size="small"
            onClick={() => {
              try {
                markAllAsRead();
              } catch (e) {
                console.error('Error marking all as read:', e);
              }
            }}
          >
            {t('notifications.markAllRead', 'Mark all as read')}
          </Button>
        )}
      </div>

      <div className={styles.notificationBody}>
        {notifications.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={t('notifications.noNotifications', 'No notifications')}
          />
        ) : (
          <List
            dataSource={notifications}
            renderItem={(notification: any) => {
              if (!notification) return null;
              return (
                <List.Item
                  className={`${styles.notificationItem} ${!notification.is_read ? styles.unread : ''}`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className={styles.notificationContent}>
                    <div className={styles.notificationIcon}>
                      {getTypeIcon(notification.type)}
                    </div>
                    <div className={styles.notificationText}>
                      <Text strong>{notification.title}</Text>
                      <Text type="secondary" className={styles.notificationMessage}>
                        {notification.message}
                      </Text>
                      <Text type="secondary" className={styles.notificationTime}>
                        {notification.created_at ? formatRelativeTime(notification.created_at) : ''}
                      </Text>
                    </div>
                    {!notification.is_read && (
                      <Badge status="processing" />
                    )}
                  </div>
                </List.Item>
              );
            }}
          />
        )}
      </div>

      <div className={styles.notificationFooter}>
        {!isFullPage && (
          <Button type="link" onClick={() => navigate('/notifications')}>
            {t('notifications.viewAll', 'View all notifications')}
          </Button>
        )}
      </div>
    </div>
  );
};

export default NotificationList;
