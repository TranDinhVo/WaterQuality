import React, { useEffect, useState } from 'react';
import {
  Card,
  Row,
  Col,
  Typography,
  Spin,
  DatePicker,
  Space,
  Statistic,
} from 'antd';
import {
  BarChartOutlined,
  LineChartOutlined,
  PieChartOutlined,
  RiseOutlined,
} from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import { useTranslation } from 'react-i18next';
import { analyticsAPI } from '@/api/analytics.api';
import type { AnalyticsTrend, AnalyticsFilters } from '@/types/api.types';
import styles from './Analytics.module.scss';

const { Title } = Typography;
const { RangePicker } = DatePicker;

const Analytics: React.FC = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AnalyticsTrend | null>(null);
  const [filters, setFilters] = useState<AnalyticsFilters>({});

  useEffect(() => {
    fetchAnalytics();
  }, [filters]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await analyticsAPI.getTrends(filters);
      setData(response.data);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  // Quality Trend Line Chart
  const qualityTrendOption = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: [t('waterQuality.rating.safe'), t('waterQuality.rating.warning'), t('waterQuality.rating.danger')],
      bottom: 0,
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: data?.qualityTrend?.map((item) => item.month) || [],
    },
    yAxis: {
      type: 'value',
    },
    series: [
      {
        name: t('waterQuality.rating.safe'),
        type: 'line',
        smooth: true,
        data: data?.qualityTrend?.map((item) => item.safe) || [],
        itemStyle: { color: '#52c41a' },
        areaStyle: { opacity: 0.1 },
      },
      {
        name: t('waterQuality.rating.warning'),
        type: 'line',
        smooth: true,
        data: data?.qualityTrend?.map((item) => item.warning) || [],
        itemStyle: { color: '#faad14' },
        areaStyle: { opacity: 0.1 },
      },
      {
        name: t('waterQuality.rating.danger'),
        type: 'line',
        smooth: true,
        data: data?.qualityTrend?.map((item) => item.danger) || [],
        itemStyle: { color: '#ff4d4f' },
        areaStyle: { opacity: 0.1 },
      },
    ],
  };

  // Parameter Trend Chart
  const parameterTrendOption = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: [t('waterQuality.ph'), t('waterQuality.turbidity'), t('waterQuality.cod'), t('waterQuality.bod')],
      bottom: 0,
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: data?.parameterTrend?.map((item) => item.month) || [],
    },
    yAxis: {
      type: 'value',
    },
    series: [
      {
        name: t('waterQuality.ph'),
        type: 'bar',
        data: data?.parameterTrend?.map((item) => item.avgPh) || [],
        itemStyle: { color: '#1890ff' },
      },
      {
        name: t('waterQuality.turbidity'),
        type: 'bar',
        data: data?.parameterTrend?.map((item) => item.avgTurbidity) || [],
        itemStyle: { color: '#722ed1' },
      },
      {
        name: t('waterQuality.cod'),
        type: 'bar',
        data: data?.parameterTrend?.map((item) => item.avgCod) || [],
        itemStyle: { color: '#13c2c2' },
      },
      {
        name: t('waterQuality.bod'),
        type: 'bar',
        data: data?.parameterTrend?.map((item) => item.avgBod) || [],
        itemStyle: { color: '#eb2f96' },
      },
    ],
  };

  // Source Types Pie Chart
  const sourceTypesOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)',
    },
    legend: {
      orient: 'vertical',
      right: 10,
      top: 'center',
    },
    series: [
      {
        name: t('waterSources.sourceType'),
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2,
        },
        label: {
          show: false,
        },
        emphasis: {
          label: {
            show: true,
            fontWeight: 'bold',
          },
        },
        data: data?.sourceTypes || [],
      },
    ],
  };

  // Priority Distribution Chart
  const priorityOption = {
    tooltip: {
      trigger: 'item',
    },
    series: [
      {
        type: 'pie',
        radius: '70%',
        data: [
          { value: data?.priorityDistribution?.urgent || 0, name: t('reports.priorityLevel.urgent'), itemStyle: { color: '#ff4d4f' } },
          { value: data?.priorityDistribution?.high || 0, name: t('reports.priorityLevel.high'), itemStyle: { color: '#fa8c16' } },
          { value: data?.priorityDistribution?.medium || 0, name: t('reports.priorityLevel.medium'), itemStyle: { color: '#1890ff' } },
          { value: data?.priorityDistribution?.low || 0, name: t('reports.priorityLevel.low'), itemStyle: { color: '#d9d9d9' } },
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)',
          },
        },
      },
    ],
  };

  if (loading && !data) {
    return (
      <div className={styles.analyticsLoading}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className={styles.analyticsPage}>
      <div className="page-header">
        <div className="header-left">
          <Title level={2}>{t('menu.analytics')}</Title>
          <p>{t('dashboard.subtitle')}</p>
        </div>
        <div className="header-right">
          <Space>
            <RangePicker
              placeholder={[t('common.date'), t('common.date')]}
              onChange={(dates) => {
                if (dates) {
                  setFilters({
                    ...filters,
                    startDate: dates[0]?.format('YYYY-MM-DD'),
                    endDate: dates[1]?.format('YYYY-MM-DD'),
                  });
                } else {
                  setFilters({
                    ...filters,
                    startDate: undefined,
                    endDate: undefined,
                  });
                }
              }}
            />
          </Space>
        </div>
      </div>

      {/* Statistics Summary */}
      <Row gutter={[16, 16]} className={styles.statsRow}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title={t('waterQuality.parameters')}
              value={data?.qualityTrend?.reduce((sum, item) => sum + item.safe + item.warning + item.danger, 0) || 0}
              prefix={<BarChartOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title={t('waterQuality.rating.safe')}
              value={
                data?.qualityTrend && data.qualityTrend.length > 0
                  ? Math.round(
                      (data.qualityTrend.reduce((sum, item) => sum + item.safe, 0) /
                        data.qualityTrend.reduce((sum, item) => sum + item.safe + item.warning + item.danger, 0)) *
                        100
                    )
                  : 0
              }
              suffix="%"
              valueStyle={{ color: '#52c41a' }}
              prefix={<RiseOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title={t('dashboard.totalSources')}
              value={data?.sourceTypes?.reduce((sum, item) => sum + item.value, 0) || 0}
              prefix={<LineChartOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title={t('dashboard.highPriorityReports')}
              value={(data?.priorityDistribution?.urgent || 0) + (data?.priorityDistribution?.high || 0)}
              prefix={<PieChartOutlined />}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Charts */}
      <Row gutter={[16, 16]} className={styles.chartsRow}>
        <Col xs={24} lg={12}>
          <Card title={t('dashboard.qualityTrend')} className={styles.chartCard}>
            <ReactECharts option={qualityTrendOption} style={{ height: 350 }} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title={t('waterQuality.parameters')} className={styles.chartCard}>
            <ReactECharts option={parameterTrendOption} style={{ height: 350 }} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} className={styles.chartsRow}>
        <Col xs={24} lg={12}>
          <Card title={t('waterSources.sourceType')} className={styles.chartCard}>
            <ReactECharts option={sourceTypesOption} style={{ height: 300 }} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title={t('dashboard.priorityDistribution')} className={styles.chartCard}>
            <ReactECharts option={priorityOption} style={{ height: 300 }} />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Analytics;
