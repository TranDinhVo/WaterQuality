import React, { useState, useEffect } from 'react';
import {
  Table,
  Card,
  Button,
  Tag,
  Space,
  Select,
  Row,
  Col,
  Typography,
  Badge,
  Modal,
} from 'antd';
import {
  AlertOutlined,
  CheckOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { alertsAPI } from '@/api/alerts.api';
import { usePagination } from '@/hooks/usePagination';
import { formatDateTime, formatRelativeTime } from '@/utils/formatters';
import { useTranslation } from 'react-i18next';
import type { Alert } from '@/types/api.types';
import styles from './AlertList.module.scss';

const { Title } = Typography;

import { useAppSelector } from '@/store/hooks';

const AlertList: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAppSelector((state) => state.auth);
  const canManage = user?.role === 'admin' || user?.role === 'agency';
  const { page, pageSize, handlePageChange, getAntdPagination } = usePagination();
  
  const [loading, setLoading] = useState(false);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState<any>({});

  useEffect(() => {
    fetchAlerts();
  }, [page, pageSize, filters]);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const response = await alertsAPI.getAll(filters, { page, limit: pageSize }) as any;

      setAlerts(response.data.items);
      setTotal(response.data.pagination.total);

    } catch (error) {
      console.error('Failed to fetch alerts:', error);
    } finally {
      setLoading(false);
    }
  };
  // console.log("Data", alerts);
  const handleAcknowledge = async (id: string) => {
    try {
      await alertsAPI.update(id, { status: 'acknowledged' });
      fetchAlerts();
    } catch (error) {
      console.error('Failed to acknowledge alert:', error);
    }
  };

  const handleResolve = async (id: string) => {
    Modal.confirm({
      title: t('common.confirm'),
      content: 'Bạn có chắc chắn muốn đánh dấu cảnh báo này đã giải quyết?',
      okText: t('common.confirm'),
      cancelText: t('common.cancel'),
      onOk: async () => {
        try {
          await alertsAPI.update(id, { status: 'resolved' });
          fetchAlerts();
        } catch (error) {
          console.error('Failed to resolve alert:', error);
        }
      },
    });
  };

  const getSeverityBadge = (severity: string) => {
    const config: Record<string, { status: any; text: string }> = {
      danger: { status: 'error', text: t('alerts.severityLevel.danger') },
      warning: { status: 'warning', text: t('alerts.severityLevel.warning') },
      info: { status: 'processing', text: t('alerts.severityLevel.info') },
    };
    return <Badge status={config[severity]?.status} text={config[severity]?.text} />;
  };

  const getStatusTag = (status: string) => {
    const config: Record<string, { color: string; label: string }> = {
      active: { color: 'red', label: t('alerts.alertStatus.active') },
      acknowledged: { color: 'orange', label: t('alerts.alertStatus.acknowledged') },
      resolved: { color: 'green', label: t('alerts.alertStatus.resolved') },
    };
    return <Tag color={config[status]?.color}>{config[status]?.label}</Tag>;
  };

  const columns: ColumnsType<Alert> = [
    {
      title: t('alerts.severity'),
      dataIndex: 'severity',
      key: 'severity',
      width: 120,
      render: (severity: string) => getSeverityBadge(severity),
    },
    {
      title: t('alerts.message'),
      dataIndex: 'message',
      key: 'message',
      ellipsis: true,
    },
    {
      title: t('waterSources.sourceName'),
      dataIndex: 'water_source_name',
      key: 'water_source_name',
      width: 200,
    },
    {
      title: t('common.status'),
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: string) => getStatusTag(status),
    },
    {
      title: t('common.createdAt'),
      dataIndex: 'created_at',
      key: 'created_at',
      width: 180,
      render: (date: string) => (
        <Space direction="vertical" size={0}>
          <span>{formatRelativeTime(date)}</span>
          <span style={{ fontSize: 12, color: '#8c8c8c' }}>
            {formatDateTime(date)}
          </span>
        </Space>
      ),
    },
    {
      title: t('common.actions'),
      key: 'actions',
      fixed: 'right',
      width: 200,
      render: (_, record: Alert) => {
        if (!canManage) return null;
        
        return (
        <Space>
          {record.status === 'active' && (
            <Button
              type="link"
              icon={<CheckOutlined />}
              onClick={() => handleAcknowledge(record.id)}
            >
              Xác nhận
            </Button>
          )}
          {record.status === 'acknowledged' && (
            <Button
              type="link"
              icon={<CheckOutlined />}
              onClick={() => handleResolve(record.id)}
            >
              Giải quyết
            </Button>
          )}
        </Space>
      )},
    },
  ];

  return (
    <div className={styles.alertList}>
      <div className="page-header">
        <div className="header-left">
          <Title level={2}>
            <AlertOutlined /> {t('alerts.title')}
          </Title>
          <p>{t('alerts.subtitle')}</p>
        </div>
      </div>

      <Card className={styles.filterCard}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={6}>
            <Select
              placeholder={t('alerts.severity')}
              style={{ width: '100%' }}
              value={filters.severity}
              onChange={(value) => setFilters({ ...filters, severity: value })}
              allowClear
            >
              <Select.Option value="danger">{t('alerts.severityLevel.danger')}</Select.Option>
              <Select.Option value="warning">{t('alerts.severityLevel.warning')}</Select.Option>
              <Select.Option value="info">{t('alerts.severityLevel.info')}</Select.Option>
            </Select>
          </Col>
          
          <Col xs={24} sm={12} lg={6}>
            <Select
              placeholder={t('common.status')}
              style={{ width: '100%' }}
              value={filters.status}
              onChange={(value) => setFilters({ ...filters, status: value })}
              allowClear
            >
              <Select.Option value="active">{t('alerts.alertStatus.active')}</Select.Option>
              <Select.Option value="acknowledged">{t('alerts.alertStatus.acknowledged')}</Select.Option>
              <Select.Option value="resolved">{t('alerts.alertStatus.resolved')}</Select.Option>
            </Select>
          </Col>
        </Row>
      </Card>

      <Card className={styles.tableCard}>
        <Table
          columns={columns}
          dataSource={alerts}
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

export default AlertList;