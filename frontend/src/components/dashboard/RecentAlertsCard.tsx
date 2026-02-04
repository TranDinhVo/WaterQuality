import React from 'react';
import { Card, List, Tag, Badge, Empty } from 'antd';
import { AlertOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { formatRelativeTime } from '@/utils/formatters';
import type { Alert } from '@/types/api.types';
import styles from './RecentAlertsCard.module.scss';

interface RecentAlertsCardProps {
  alerts: Alert[];
}

const RecentAlertsCard: React.FC<RecentAlertsCardProps> = ({ alerts }) => {
  const navigate = useNavigate();

  const getSeverityColor = (severity: string) => {
    const colors: Record<string, string> = {
      danger: 'red',
      warning: 'orange',
      info: 'blue',
    };
    return colors[severity] || 'default';
  };

  const getSeverityLabel = (severity: string) => {
    const labels: Record<string, string> = {
      danger: 'Nguy hiểm',
      warning: 'Cảnh báo',
      info: 'Thông tin',
    };
    return labels[severity] || severity;
  };

  return (
    <Card
      title="Cảnh báo gần đây"
      className={styles.recentAlertsCard}
      extra={<a onClick={() => navigate('/alerts')}>Xem tất cả →</a>}
    >
      {alerts.length === 0 ? (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="Không có cảnh báo"
        />
      ) : (
        <List
          dataSource={alerts}
          renderItem={(alert) => (
            <List.Item
              className={styles.alertItem}
              onClick={() => navigate(`/alerts/${alert.id}`)}
            >
              <div className={styles.alertContent}>
                <div className={styles.alertHeader}>
                  <Badge
                    status={
                      alert.severity === 'danger'
                        ? 'error'
                        : alert.severity === 'warning'
                        ? 'warning'
                        : 'processing'
                    }
                  />
                  <Tag color={getSeverityColor(alert.severity)} className={styles.severityTag}>
                    {getSeverityLabel(alert.severity)}
                  </Tag>
                </div>
                <div className={styles.alertMessage}>{alert.message}</div>
                <div className={styles.alertFooter}>
                  <span className={styles.alertSource}>
                    {alert.waterSource?.name}
                  </span>
                  <span className={styles.alertTime}>
                    <ClockCircleOutlined />
                    {formatRelativeTime(alert.created_at)}
                  </span>
                </div>
              </div>
            </List.Item>
          )}
        />
      )}
    </Card>
  );
};

export default RecentAlertsCard;