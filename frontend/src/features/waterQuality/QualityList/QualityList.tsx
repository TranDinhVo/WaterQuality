import React, { useState, useEffect } from 'react';
import {
  Table,
  Card,
  Button,
  Input,
  Select,
  Tag,
  Space,
  DatePicker,
  Row,
  Col,
  Typography,
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  ExperimentOutlined,
  BarChartOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import type { ColumnsType } from 'antd/es/table';
import { waterQualityAPI } from '@/api/waterQuality.api';
import { waterSourcesAPI } from '@/api/waterSources.api';
import { usePagination } from '@/hooks/usePagination';
import { useAuth } from '@/hooks/useAuth';
import { formatDateTime } from '@/utils/formatters';
import { useTranslation } from 'react-i18next';
import type { WaterQuality } from '@/types/api.types';
import styles from './QualityList.module.scss';
const { Title } = Typography;
const { RangePicker } = DatePicker;

const QualityList: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { hasRole } = useAuth();
  const { page, pageSize, handlePageChange, getAntdPagination } = usePagination();
  
  const [loading, setLoading] = useState(false);
  const [qualities, setQualities] = useState<WaterQuality[]>([]);
  const [total, setTotal] = useState(0);
  const [sources, setSources] = useState<any[]>([]);
  const [filters, setFilters] = useState<any>({});

  useEffect(() => {
    fetchSources();
    fetchQualities();
  }, [page, pageSize, filters]);

  const fetchSources = async () => {
    try {
      const response = await waterSourcesAPI.getAll({}, { limit: 100 }) as any;
      
      let items = [];
      if (Array.isArray(response?.data?.items)) {
         items = response.data.items;
      } else if (Array.isArray(response?.items)) {
         items = response.items;
      } else if (Array.isArray(response?.data)) {
         items = response.data;
      }
      
      setSources(items);
    } catch (error) {
      console.error('Failed to fetch sources:', error);
      setSources([]);
    }
  };

  const fetchQualities = async () => {
    try {
      setLoading(true);
      const response = await waterQualityAPI.getAll(filters, { page, limit: pageSize }) as any;
      
      let items = [];
      let totalCount = 0;

      // Check for nested structure: { data: { items: [], pagination: {} } }
      if (Array.isArray(response?.data?.items)) {
        items = response.data.items;
        totalCount = response.data.pagination?.total || 0;
      } 
      // Check for direct structure: { items: [], pagination: {} }
      else if (Array.isArray(response?.items)) {
        items = response.items;
        totalCount = response.pagination?.total || 0;
      }
      // Check for simple array in data
      else if (Array.isArray(response?.data)) {
        items = response.data;
        totalCount = items.length;
      }

      setQualities(items);
      setTotal(totalCount);
    } catch (error) {
      console.error('Failed to fetch qualities:', error);
      setQualities([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: string, value: any) => {
    setFilters((prev: any) => ({ ...prev, [key]: value }));
  };

  const getRatingTag = (rating: string) => {
    if (!rating) return <Tag>Unknown</Tag>;
    const config: Record<string, { color: string; label: string }> = {
      safe: { color: 'green', label: t('waterQuality.rating.safe') },
      warning: { color: 'orange', label: t('waterQuality.rating.warning') },
      danger: { color: 'red', label: t('waterQuality.rating.danger') },
    };
    return <Tag color={config[rating]?.color}>{config[rating]?.label || rating}</Tag>;
  };
console.log(qualities);
  const columns: ColumnsType<WaterQuality> = [
    {
      title: t('waterSources.sourceName'),
      dataIndex: 'water_source_name',
      key: 'water_source_name',
      ellipsis: true,
    },
    {
      title: t('waterQuality.overallRating'),
      dataIndex: 'overall_rating',
      key: 'overall_rating',
      width: 120,
      render: (rating: string) => getRatingTag(rating),
    },
    {
      title: 'pH',
      dataIndex: 'ph',
      key: 'ph',
      width: 80,
      render: (value: number) => value?.toFixed(1) || '-',
    },
    {
      title: t('waterQuality.turbidity'),
      dataIndex: 'turbidity',
      key: 'turbidity',
      width: 100,
      render: (value: number) => value ? `${value.toFixed(1)} NTU` : '-',
    },
    {
      title: 'COD',
      dataIndex: 'cod',
      key: 'cod',
      width: 100,
      render: (value: number) => value ? `${value.toFixed(1)} mg/L` : '-',
    },
    {
      title: 'BOD',
      dataIndex: 'bod',
      key: 'bod',
      width: 100,
      render: (value: number) => value ? `${value.toFixed(1)} mg/L` : '-',
    },
    {
      title: t('waterQuality.measuredAt'),
      dataIndex: 'measured_at',
      key: 'measured_at',
      width: 180,
      render: (date: string) => formatDateTime(date),
      sorter: true,
    },
    {
      title: t('common.actions'),
      key: 'actions',
      fixed: 'right',
      width: 150,
      render: (_, record: WaterQuality) => (
        <Space>
          <Button
            type="link"
            icon={<BarChartOutlined />}
            onClick={() => navigate(`/water-quality/history/${record.water_source_id}`)}
          >
            {t('common.history')}
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className={styles.qualityList}>
      <div className={styles.pageHeader}>
        <div className={styles.headerLeft}>
          <Title level={2}>{t('waterQuality.title')}</Title>
          <p>{t('waterQuality.subtitle')}</p>
        </div>
        {hasRole(['agency', 'admin']) && (
          <div className={styles.headerRight}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate('/water-quality/input')}
            >
              {t('waterQuality.inputQuality')}
            </Button>
          </div>
        )}
      </div>

      <Card className={styles.filterCard}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={8}>
            <Select
              placeholder={t('waterSources.sourceName')}
              style={{ width: '100%' }}
              value={filters.waterSourceId}
              onChange={(value) => handleFilterChange('waterSourceId', value)}
              allowClear
              showSearch
              filterOption={(input, option) =>
                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
              options={sources.map(s => ({
                label: s.name,
                value: s.id,
              }))}
            />
          </Col>
          
          <Col xs={24} sm={12} lg={6}>
            <Select
              placeholder={t('waterQuality.overallRating')}
              style={{ width: '100%' }}
              value={filters.rating}
              onChange={(value) => handleFilterChange('rating', value)}
              allowClear
            >
              <Select.Option value="safe">{t('waterQuality.rating.safe')}</Select.Option>
              <Select.Option value="warning">{t('waterQuality.rating.warning')}</Select.Option>
              <Select.Option value="danger">{t('waterQuality.rating.danger')}</Select.Option>
            </Select>
          </Col>
          
          <Col xs={24} sm={12} lg={8}>
            <RangePicker
              style={{ width: '100%' }}
              placeholder={['Từ ngày', 'Đến ngày']}
              onChange={(dates) => {
                if (dates) {
                  handleFilterChange('startDate', dates[0]?.format('YYYY-MM-DD'));
                  handleFilterChange('endDate', dates[1]?.format('YYYY-MM-DD'));
                } else {
                  handleFilterChange('startDate', undefined);
                  handleFilterChange('endDate', undefined);
                }
              }}
            />
          </Col>
        </Row>
      </Card>

      <Card className={styles.tableCard}>
        <Table
          columns={columns}
          dataSource={qualities}
          rowKey="id"
          loading={loading}
          pagination={getAntdPagination({ total, page, limit: pageSize })}
          scroll={{ x: 1200 }}
          onChange={(pagination) => {
            if (pagination.current && pagination.pageSize) {
              handlePageChange(pagination.current, pagination.pageSize);
            }
          }}
        />
      </Card>
    </div>
  );
};

export default QualityList;