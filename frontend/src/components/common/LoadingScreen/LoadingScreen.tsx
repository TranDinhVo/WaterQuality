import React from 'react';
import { Spin } from 'antd';
import styles from './LoadingScreen.module.scss';

interface LoadingScreenProps {
  tip?: string;
  fullscreen?: boolean;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ 
  tip = 'Đang tải...', 
  fullscreen = true 
}) => {
  return (
    <div className={`${styles.loadingScreen} ${fullscreen ? styles.fullscreen : ''}`}>
      <div className={styles.loadingContent}>
        <div className={styles.loadingLogo}>💧</div>
        <Spin size="large" />
        {tip && <div className={styles.loadingTip}>{tip}</div>}
      </div>
    </div>
  );
};

export default LoadingScreen;