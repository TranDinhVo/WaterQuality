import React, { useState, useEffect } from 'react';
import {
  Table,
  Card,
  Button,
  Input,
  Select,
  Tag,
  Space,
  Row,
  Col,
  Typography,
  Tooltip,
  Modal,
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  EnvironmentOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import type { ColumnsType } from 'antd/es/table';
import { waterSourcesAPI } from '@/api/waterSources.api';
import { usePagination } from '@/hooks/usePagination';
import { useDebounce } from '@/hooks/useDebounce';
import { formatDateTime } from '@/utils/formatters';
import { useTranslation } from 'react-i18next';
import type { WaterSource } from '@/types/api.types';
import SourceForm from '../SourceForm/SourceForm';
import styles from './SourceList.module.scss';
import { useAppSelector } from '@/store/hooks';

const { Title } = Typography;

const SourceList: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { page, pageSize, handlePageChange, getAntdPagination } = usePagination();
  const { user } = useAppSelector((state) => state.auth);
  
  const [loading, setLoading] = useState(false);
  const [sources, setSources] = useState<WaterSource[]>([]);
  const [total, setTotal] = useState(0);
  const [searchText, setSearchText] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>();
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const debouncedSearch = useDebounce(searchText, 500);

  useEffect(() => {
    fetchSources();
  }, [page, pageSize, debouncedSearch, typeFilter]);

  const fetchSources = async () => {
    try {
      setLoading(true);
      const response = await waterSourcesAPI.getAll({
        search: debouncedSearch,
        type: typeFilter,
      }, { page, limit: pageSize }) as any;
      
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

      setSources(items);
      setTotal(totalCount);
    } catch (error) {
      console.error('Failed to fetch sources:', error);
      setSources([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  const getQualityTag = (rating: string) => {
    const config: Record<string, { color: string; label: string }> = {
      safe: { color: 'green', label: t('waterQuality.rating.safe') },
      warning: { color: 'orange', label: t('waterQuality.rating.warning') },
      danger: { color: 'red', label: t('waterQuality.rating.danger') },
    };
    return <Tag color={config[rating]?.color}>{config[rating]?.label}</Tag>;
  };

  const getTypeLabel = (type: string) => {
    return t(`waterSources.types.${type}`) || type;
  };

  const columns: ColumnsType<WaterSource> = [
    {
      title: t('waterSources.sourceCode'),
      dataIndex: 'id',
      key: 'id',
      fixed: 'left',
      width: 120,
      render: (code: string, record: WaterSource) => (
        <a onClick={() => navigate(`/water-sources/${record.id}`)}>
          {code}
        </a>
      ),
    },
    {
      title: t('waterSources.sourceName'),
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
    },
    {
      title: t('waterSources.sourceType'),
      dataIndex: 'type',
      key: 'type',
      width: 120,
      render: (type: string) => getTypeLabel(type),
    },
    {
      title: t('common.location'),
      key: 'location',
      width: 200,
      render: (_, record: WaterSource) => (
        <Tooltip title={record.address}>
          <div className={styles.locationInfo}>
            <EnvironmentOutlined />
            <span>{`${record.district}, ${record.province}`}</span>
          </div>
        </Tooltip>
      ),
    },
    {
      title: t('waterSources.latestQuality'),
      dataIndex: 'latest_quality_rating',
      key: 'latest_quality_rating',
      width: 120,
      render: (rating: string) => rating ? getQualityTag(rating) : '-',
    },
    {
      title: t('common.createdAt'),
      dataIndex: 'created_at',
      key: 'created_at',
      width: 180,
      render: (date: string) => formatDateTime(date),
    },
    {
      title: t('common.actions'),
      key: 'actions',
      fixed: 'right',
      width: 100,
      render: (_, record: WaterSource) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/water-sources/${record.id}`)}
          >
            {t('common.view')}
          </Button>
        </Space>
      ),
    },
  ];

  const canManage = user?.role === 'admin' || user?.role === 'agency';

  return (
    <div className={styles.sourceList}>
      <div className={styles.pageHeader}>
        <div className={styles.headerLeft}>
          <Title level={2}>{t('waterSources.title')}</Title>
          <p>{t('waterSources.subtitle')}</p>
        </div>
        <div className={styles.headerRight}>
          <Space>
            <Button
              icon={<EnvironmentOutlined />}
              onClick={() => navigate('/water-sources/map')}
            >
              {t('waterSources.mapView')}
            </Button>
            {canManage && (
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => setIsModalOpen(true)}
              >
                {t('waterSources.createSource')}
              </Button>
            )}
          </Space>
        </div>
      </div>

      <Card className={styles.filterCard}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={8}>
            <Input
              placeholder={t('common.search')}
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              allowClear
            />
          </Col>
          
          <Col xs={24} sm={12} lg={6}>
            <Select
              placeholder={t('waterSources.sourceType')}
              style={{ width: '100%' }}
              value={typeFilter}
              onChange={setTypeFilter}
              allowClear
            >
              <Select.Option value="river">{t('waterSources.types.river')}</Select.Option>
              <Select.Option value="lake">{t('waterSources.types.lake')}</Select.Option>
              <Select.Option value="well">{t('waterSources.types.well')}</Select.Option>
              <Select.Option value="reservoir">{t('waterSources.types.reservoir')}</Select.Option>
              <Select.Option value="groundwater">{t('waterSources.types.groundwater')}</Select.Option>
            </Select>
          </Col>
        </Row>
      </Card>

      <Card className={styles.tableCard}>
        <Table
          columns={columns}
          dataSource={sources}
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

      <Modal
        title={t('waterSources.createSource')}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={800}
        destroyOnClose
      >
        <SourceForm 
          onSuccess={() => {
            setIsModalOpen(false);
            fetchSources();
          }} 
        />
      </Modal>
    </div>
  );
};

export default SourceList;