import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, Spin, Typography, Row, Col, Table, Space, Tag } from 'antd';
import { ArrowLeftOutlined, LineChartOutlined } from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import { waterQualityAPI } from '@/api/waterQuality.api';
import { waterSourcesAPI } from '@/api/waterSources.api';
import { formatDateTime } from '@/utils/formatters';
import { useTranslation } from 'react-i18next';
import type { WaterQuality, WaterSource } from '@/types/api.types';
import styles from './QualityHistory.module.scss';
import { ColumnsType } from 'antd/es/table';

const { Title } = Typography;

const QualityHistory: React.FC = () => {
  const { waterSourceId } = useParams<{ waterSourceId: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState<WaterQuality[]>([]);
  const [source, setSource] = useState<WaterSource | null>(null);

  useEffect(() => {
    if (waterSourceId) {
      fetchData();
    }
  }, [waterSourceId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [historyRes, sourceRes] = await Promise.all([
        waterQualityAPI.getHistory(waterSourceId as string, { limit: 100 }),
        waterSourcesAPI.getById(waterSourceId as string)
      ]);
      
      // API returns structure: { status: 'success', data: { data: [], pagination: {} } }
      // OR if interceptor handles it: { data: [], pagination: {} }
      const rawData = (historyRes as any).data || historyRes;
      const historyData = Array.isArray(rawData) 
        ? rawData 
        : (Array.isArray(rawData.items) ? rawData.items 
           : (Array.isArray(rawData.data) ? rawData.data : []));

      // Ensure history data is sorted chronologically for the chart
      const sortedHistory = [...historyData].sort((a: WaterQuality, b: WaterQuality) => 
        new Date(a.measured_at).getTime() - new Date(b.measured_at).getTime()
      );
      
      setHistory(sortedHistory);
      setSource(sourceRes.data);
    } catch (error) {
      console.error('Failed to fetch history data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getChartOption = () => {
    const dates = history.map(item => formatDateTime(item.measured_at));
    
    return {
      title: {
        text: t('waterQuality.parameters'),
        left: 'center'
      },
      tooltip: {
        trigger: 'axis'
      },
      legend: {
        data: ['pH', 'Turbidity (NTU)', 'COD (mg/L)', 'BOD (mg/L)', 'DO (mg/L)'],
        bottom: 0
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '10%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: dates
      },
      yAxis: {
        type: 'value'
      },
      series: [
        {
          name: 'pH',
          type: 'line',
          data: history.map(item => item.ph),
          smooth: true
        },
        {
          name: 'Turbidity (NTU)',
          type: 'line',
          data: history.map(item => item.turbidity),
          smooth: true
        },
        {
          name: 'COD (mg/L)',
          type: 'line',
          data: history.map(item => item.cod),
          smooth: true
        },
        {
          name: 'BOD (mg/L)',
          type: 'line',
          data: history.map(item => item.bod),
          smooth: true
        },
        {
          name: 'DO (mg/L)',
          type: 'line',
          data: history.map(item => item.dissolved_oxygen),
          smooth: true
        }
      ]
    };
  };

  const columns: ColumnsType<WaterQuality> = [
    {
      title: t('waterQuality.measuredAt'),
      dataIndex: 'measured_at',
      key: 'measured_at',
      render: (date: string) => formatDateTime(date),
      sorter: (a, b) => new Date(a.measured_at).getTime() - new Date(b.measured_at).getTime(),
      defaultSortOrder: 'descend',
    },
    {
      title: t('waterQuality.overallRating'),
      dataIndex: 'overall_rating',
      key: 'overall_rating',
      render: (rating: string) => {
        let color = 'default';
        if (rating === 'safe') color = 'green';
        if (rating === 'warning') color = 'orange';
        if (rating === 'danger') color = 'red';
        return <Tag color={color}>{t(`waterQuality.rating.${rating}`).toUpperCase()}</Tag>;
      }
    },
    {
      title: 'pH',
      dataIndex: 'ph',
      key: 'ph',
    },
    {
      title: 'Turbidity (NTU)',
      dataIndex: 'turbidity',
      key: 'turbidity',
    },
    {
      title: 'COD (mg/L)',
      dataIndex: 'cod',
      key: 'cod',
    },
    {
      title: 'BOD (mg/L)',
      dataIndex: 'bod',
      key: 'bod',
    },
  ];

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className={styles.qualityHistory}>
      <div className="page-header">
        <Space direction="vertical" style={{ width: '100%' }}>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/water-quality')}
          >
            {t('common.back')}
          </Button>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Title level={2}>
              <LineChartOutlined /> {t('common.history')}: {source?.name}
            </Title>
          </div>
        </Space>
      </div>

      <Card className={styles.chartCard}>
        <ReactECharts option={getChartOption()} style={{ height: 400 }} />
      </Card>

      <Card title={t('common.details')} className={styles.tableCard} style={{ marginTop: 20 }}>
        <Table
          columns={columns}
          dataSource={[...history].reverse()} // Show newest first in table
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  );
};

export default QualityHistory;
