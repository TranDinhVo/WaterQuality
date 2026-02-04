import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Layout } from 'antd';
import Header from './Header';
import Sidebar from './Sidebar';
import styles from './MainLayout.module.scss';

const { Content, Footer } = Layout;

const MainLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);

  const toggleCollapsed = () => {
    setCollapsed(!collapsed);
  };

  return (
    <Layout className={styles.mainLayout}>
      <Sidebar collapsed={collapsed} />
      
      <Layout className={`${styles.siteLayout} ${collapsed ? styles.collapsed : ''}`}>
        <Header collapsed={collapsed} onToggle={toggleCollapsed} />
        
        <Content className={styles.siteContent}>
          <div className={styles.contentWrapper}>
            <Outlet />
          </div>
        </Content>
        
        <Footer className={styles.siteFooter}>
          Water Quality Management System © 2026
        </Footer>
      </Layout>
    </Layout>
  );
};

export default MainLayout;