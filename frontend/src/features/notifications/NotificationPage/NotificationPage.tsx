import React from 'react';
import { Card, Typography } from 'antd';
import { useTranslation } from 'react-i18next';
import NotificationList from '../NotificationList/NotificationList';
import styles from './NotificationPage.module.scss';

const { Title } = Typography;

const NotificationPage: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className={styles.container}>
      <Title level={4}>{t('notifications.title')}</Title>
      <Card>
        {/* We might need to adjust NotificationList to handle full page mode differently 
            (e.g., pagination, no "View All" button) */}
        <NotificationList isFullPage={true} />
      </Card>
    </div>
  );
};

export default NotificationPage;
