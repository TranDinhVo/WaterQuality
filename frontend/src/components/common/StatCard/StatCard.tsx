import React from 'react';
import { Card, Statistic } from 'antd';
import { RiseOutlined, FallOutlined } from '@ant-design/icons';
import styles from './StatCard.module.scss';

interface StatCardProps {
  title: string;
  value: number;
  prefix?: React.ReactNode;
  suffix?: string;
  trend?: number;
  trendLabel?: string;
  icon?: React.ReactNode;
  color?: string;
  onClick?: () => void;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  prefix,
  suffix,
  trend,
  trendLabel,
  icon,
  color,
  onClick,
}) => {
  return (
    <Card 
      className={`${styles.statCard} ${onClick ? styles.clickable : ''}`}
      onClick={onClick}
      hoverable={!!onClick}
    >
      <div className={styles.statContent}>
        {icon && (
          <div className={styles.statIcon} style={{ color }}>
            {icon}
          </div>
        )}
        <div className={styles.statInfo}>
          <Statistic
            title={title}
            value={value}
            prefix={prefix}
            suffix={suffix}
          />
          {trend !== undefined && (
            <div className={`${styles.statTrend} ${trend >= 0 ? styles.up : styles.down}`}>
              {trend >= 0 ? <RiseOutlined /> : <FallOutlined />}
              <span>{Math.abs(trend)}%</span>
              {trendLabel && <span className={styles.trendLabel}>{trendLabel}</span>}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

export default StatCard;