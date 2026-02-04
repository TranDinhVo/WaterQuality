import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Statistic, Spin, Table, Tag, Typography } from 'antd';
import {
  RiseOutlined,
  FallOutlined,
  DropboxOutlined,
  FileTextOutlined,
  AlertOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { analyticsAPI } from '@/api/analytics.api';
import type { DashboardData, Report } from '@/types/api.types';
import QualityTrendChart from '@/components/charts/QualityTrendChart';
import QualityPieChart from '@/components/charts/QualityPieChart';
import RecentAlertsCard from '@/components/dashboard/RecentAlertsCard';
import styles from './Dashboard.module.scss';
const { Title } = Typography;

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await analyticsAPI.getDashboard();
      setData(response.data);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.dashboardLoading}>
        <Spin size="large" />
      </div>
    );
  }

  if (!data) {
    return <div>{t('common.noData')}</div>;
  }

  const { statistics, recentReports, recentAlerts, qualityTrend } = data;

  // Calculate trends (mock data for demo)
  const sourceTrend = 5;
  const reportTrend = -2;
  const alertTrend = 3;

  // Recent reports columns
  const reportColumns = [
    {
      title: t('reports.reportCode'),
      dataIndex: 'code',
      key: 'code',
      render: (code: string, record: Report) => (
        <a onClick={() => navigate(`/reports/${record.id}`)}>{code}</a>
      ),
    },
    {
      title: t('common.description'),
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: t('reports.priority'),
      dataIndex: 'priority_level',
      key: 'priority_level',
      render: (level: string) => {
        const colors: Record<string, string> = {
          urgent: 'red',
          high: 'orange',
          medium: 'blue',
          low: 'default',
        };
        return <Tag color={colors[level]}>{t(`reports.priorityLevel.${level}`)}</Tag>;
      },
    },
    {
      title: t('common.status'),
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colors: Record<string, string> = {
          new: 'blue',
          processing: 'orange',
          checked: 'cyan',
          completed: 'green',
          rejected: 'red',
        };
        return <Tag color={colors[status]}>{t(`reports.reportStatus.${status}`)}</Tag>;
      },
    },
  ];

  return (
    <div className={styles.dashboard}>
      <div className={styles.dashboardHeader}>
        <Title level={2}>{t('dashboard.title')}</Title>
        <p className={styles.dashboardSubtitle}>
          {t('dashboard.subtitle')}
        </p>
      </div>

      {/* Statistics Cards */}
      <Row gutter={[16, 16]} className={styles.statisticsRow}>
        <Col xs={24} sm={12} lg={6}>
          <Card className={styles.statCard} hoverable>
            <Statistic
              title={t('dashboard.totalSources')}
              value={statistics.totalSources}
              prefix={<DropboxOutlined className={`${styles.statIcon} ${styles.water}`} />}
              suffix={
                <span className={`${styles.trend} ${sourceTrend > 0 ? styles.up : styles.down}`}>
                  {sourceTrend > 0 ? <RiseOutlined /> : <FallOutlined />}
                  {Math.abs(sourceTrend)}%
                </span>
              }
            />
            <div className={styles.statFooter}>{t('dashboard.comparedToLastMonth')}</div>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card className={styles.statCard} hoverable>
            <Statistic
              title={t('dashboard.totalReports')}
              value={statistics.totalReports}
              prefix={<FileTextOutlined className={`${styles.statIcon} ${styles.report}`} />}
              suffix={
                <span className={`${styles.trend} ${reportTrend > 0 ? styles.up : styles.down}`}>
                  {reportTrend > 0 ? <RiseOutlined /> : <FallOutlined />}
                  {Math.abs(reportTrend)}%
                </span>
              }
            />
            <div className={styles.statFooter}>{t('dashboard.comparedToLastMonth')}</div>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card className={styles.statCard} hoverable>
            <Statistic
              title={t('dashboard.activeAlerts')}
              value={statistics.activeAlerts}
              prefix={<AlertOutlined className={`${styles.statIcon} ${styles.alert}`} />}
              suffix={
                <span className={`${styles.trend} ${alertTrend > 0 ? styles.up : styles.down}`}>
                  {alertTrend > 0 ? <RiseOutlined /> : <FallOutlined />}
                  {Math.abs(alertTrend)}%
                </span>
              }
            />
            <div className={styles.statFooter}>{t('alerts.alertStatus.active')}</div>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card className={`${styles.statCard} ${styles.qualitySummary}`} hoverable>
            <div className={styles.qualityItems}>
              <div className={styles.qualityItem}>
                <CheckCircleOutlined className={`${styles.icon} ${styles.safe}`} />
                <div className={styles.info}>
                  <div className={styles.label}>{t('waterQuality.rating.safe')}</div>
                  <div className={styles.value}>{statistics.qualityByRating.safe}</div>
                </div>
              </div>
              <div className={styles.qualityItem}>
                <WarningOutlined className={`${styles.icon} ${styles.warning}`} />
                <div className={styles.info}>
                  <div className={styles.label}>{t('waterQuality.rating.warning')}</div>
                  <div className={styles.value}>{statistics.qualityByRating.warning}</div>
                </div>
              </div>
              <div className={styles.qualityItem}>
                <CloseCircleOutlined className={`${styles.icon} ${styles.danger}`} />
                <div className={styles.info}>
                  <div className={styles.label}>{t('waterQuality.rating.danger')}</div>
                  <div className={styles.value}>{statistics.qualityByRating.danger}</div>
                </div>
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Charts Row */}
      <Row gutter={[16, 16]} className={styles.chartsRow}>
        <Col xs={24} lg={16}>
          <Card 
            title={t('dashboard.qualityTrend')} 
            className={styles.chartCard}
            extra={
              <span className={styles.chartPeriod}>{t('dashboard.last6Months')}</span>
            }
          >
            <QualityTrendChart data={qualityTrend} />
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card title={t('dashboard.qualityDistribution')} className={styles.chartCard}>
            <QualityPieChart data={statistics.qualityByRating} />
          </Card>
        </Col>
      </Row>

      {/* Recent Data Row */}
      <Row gutter={[16, 16]} className={styles.recentRow}>
        <Col xs={24} lg={16}>
          <Card 
            title={t('dashboard.recentReports')} 
            className={styles.recentCard}
            extra={
              <a onClick={() => navigate('/reports')}>{t('dashboard.viewAll')} →</a>
            }
          >
            <Table
              dataSource={recentReports}
              columns={reportColumns}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <RecentAlertsCard alerts={recentAlerts} />
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;