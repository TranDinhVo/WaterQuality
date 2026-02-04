import React from 'react';
import { Empty, Button } from 'antd';
import { useTranslation } from 'react-i18next';
import styles from './EmptyState.module.scss';

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  action?: {
    text: string;
    onClick: () => void;
    icon?: React.ReactNode;
  };
  image?: string | React.ReactNode;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  action,
  image,
}) => {
  const { t } = useTranslation();

  return (
    <div className={styles.emptyState}>
      {image && (
        typeof image === 'string' ? (
          <img src={image} alt="Empty" className={styles.emptyImage} />
        ) : (
          image
        )
      )}
      {!image && icon && <div className={styles.emptyIcon}>{icon}</div>}
      {!image && !icon && <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />}
      {title && <h3 className={styles.emptyTitle}>{title}</h3>}
      {description && <p className={styles.emptyDescription}>{description}</p>}
      {action && (
        <Button
          type="primary"
          icon={action.icon}
          onClick={action.onClick}
          className={styles.emptyAction}
        >
          {action.text}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;