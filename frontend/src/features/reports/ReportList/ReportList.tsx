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
  Badge,
  Tooltip,
  Switch,
} from 'antd';
import { useTranslation } from 'react-i18next';
import {
  PlusOutlined,
  SearchOutlined,
  FilterOutlined,
  ReloadOutlined,
  EnvironmentOutlined,
  ClockCircleOutlined,
  EyeOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import type { ColumnsType } from 'antd/es/table';
import { reportsAPI } from '@/api/reports.api';
import { usePagination } from '@/hooks/usePagination';
import { useDebounce } from '@/hooks/useDebounce';
import { useAuth } from '@/hooks/useAuth';
import { formatDateTime, formatRelativeTime } from '@/utils/formatters';
import type { Report, ReportFilters } from '@/types/api.types';
import styles from './ReportList.module.scss';

const { Title } = Typography;
const { RangePicker } = DatePicker;

const ReportList: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user, hasRole } = useAuth();
  const { page, pageSize, handlePageChange, getAntdPagination } = usePagination();
  
  const [loading, setLoading] = useState(false);
  const [reports, setReports] = useState<Report[]>([]);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState<ReportFilters>({});
  const [searchText, setSearchText] = useState('');
  const [myAssignmentsOnly, setMyAssignmentsOnly] = useState(false); // For Agency toggle
  
  const debouncedSearch = useDebounce(searchText, 500);

  useEffect(() => {
    fetchReports();
  }, [page, pageSize, debouncedSearch, filters, myAssignmentsOnly]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const queryFilters: any = { ...filters, search: debouncedSearch };
      
      // If agency and 'My Assignments' toggle is on, filter by current user
      if (myAssignmentsOnly && user?.id) {
        queryFilters.assignedTo = user.id;
      }
      
      const response = await reportsAPI.getAll(
        queryFilters,
        { page, limit: pageSize }
      );
      setReports(response.data);
      setTotal(response.pagination.total);
    } catch (error) {
      console.error('Failed to fetch reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({});
    setSearchText('');
  };// Removed getPriorityBadge and getStatusTag as their logic is now inline in columns

  const columns: ColumnsType<Report> = [
    {
      title: t('reports.reportCode'),
      dataIndex: 'code',
      key: 'code',
      fixed: 'left',
      width: 120,
      render: (code: string, record: Report) => (
        <a
          className={styles.reportCode}
          onClick={() => navigate(`/reports/${record.id}`)}
        >
          {code}
        </a>
      ),
    },
    {
      title: t('reports.priority'),
      dataIndex: 'priority_level',
      key: 'priority_level',
      width: 120,
      sorter: (a, b) => a.priority_score - b.priority_score,
      render: (level: string, record: Report) => {
        const colors: Record<string, string> = {
          urgent: 'red',
          high: 'orange',
          medium: 'blue',
          low: 'default',
        };
        return (
          <Tooltip title={`${t('reports.priorityScore')}: ${record.priority_score}/100`}>
            <Tag color={colors[level]}>{t(`reports.priorityLevel.${level}`)}</Tag>
          </Tooltip>
        );
      },
    },
    {
      title: t('reports.description'),
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
      render: (text: string) => (
        <Tooltip title={text}>
          <span>{text}</span>
        </Tooltip>
      ),
    },
    {
      title: t('reports.location'),
      key: 'location',
      width: 200,
      render: (_, record: Report) => (
        <div className={styles.locationInfo}>
          <EnvironmentOutlined className={styles.locationIcon} />
          <span>{`${record.district}, ${record.province}`}</span>
        </div>
      ),
    },
    {
      title: t('reports.status'),
      dataIndex: 'status',
      key: 'status',
      width: 120,
      filters: [
        { text: t('reports.reportStatus.new'), value: 'new' },
        { text: t('reports.reportStatus.processing'), value: 'processing' },
        { text: t('reports.reportStatus.checked'), value: 'checked' },
        { text: t('reports.reportStatus.completed'), value: 'completed' },
        { text: t('reports.reportStatus.rejected'), value: 'rejected' },
      ],
      onFilter: (value, record) => record.status === value,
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
    {
      title: t('reports.reporter'),
      dataIndex: 'reporter_name', // Assuming reporter_name is still the correct field
      key: 'reporter',
      width: 150,
    },
    {
      title: t('reports.createdAt'),
      dataIndex: 'reported_at', // Assuming reported_at is still the correct field for creation time
      key: 'reported_at',
      width: 180,
      sorter: (a, b) =>
        new Date(a.reported_at).getTime() - new Date(b.reported_at).getTime(),
      render: (date: string) => (
        <Tooltip title={formatDateTime(date)}>
          <div className={styles.timeInfo}>
            <ClockCircleOutlined />
            <span>{formatRelativeTime(date)}</span>
          </div>
        </Tooltip>
      ),
    },
    {
      title: t('common.actions'),
      key: 'actions',
      fixed: 'right',
      width: 100,
      render: (_, record: Report) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/reports/${record.id}`)}
          >
            {t('common.view')}
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className={styles.reportList}>
      <div className={styles.pageHeader}>
        <div className={styles.headerLeft}>
          <Title level={2}>{t('reports.title')}</Title>
          <p>{t('reports.subtitle')}</p>
        </div>
        <div className={styles.headerRight}>
          <Space>
            {/* Agency-only: Toggle for viewing only assigned reports */}
            {hasRole(['agency']) && (
              <Button
                type={myAssignmentsOnly ? 'primary' : 'default'}
                icon={<UserOutlined />}
                onClick={() => setMyAssignmentsOnly(!myAssignmentsOnly)}
              >
                {t('reports.myAssignments')}
              </Button>
            )}
            <Button
              type="primary"
              icon={<PlusOutlined />}
              size="large"
              onClick={() => navigate('/reports/new')}
            >
              {t('reports.createReport')}
            </Button>
          </Space>
        </div>
      </div>

      <Card className={styles.filterCard}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={8}>
            <Input
              placeholder={t('reports.searchPlaceholder')}
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              allowClear
            />
          </Col>
          
          <Col xs={24} sm={12} lg={4}>
            <Select
              placeholder="Trạng thái"
              style={{ width: '100%' }}
              value={filters.status}
              onChange={(value) => handleFilterChange('status', value)}
              allowClear
            >
              <Select.Option value="new">Mới</Select.Option>
              <Select.Option value="processing">Đang xử lý</Select.Option>
              <Select.Option value="checked">Đã kiểm tra</Select.Option>
              <Select.Option value="completed">Hoàn thành</Select.Option>
              <Select.Option value="rejected">Từ chối</Select.Option>
            </Select>
          </Col>
          
          <Col xs={24} sm={12} lg={4}>
            <Select
              placeholder="Ưu tiên"
              style={{ width: '100%' }}
              value={filters.priorityLevel}
              onChange={(value) => handleFilterChange('priorityLevel', value)}
              allowClear
            >
              <Select.Option value="urgent">Khẩn cấp</Select.Option>
              <Select.Option value="high">Cao</Select.Option>
              <Select.Option value="medium">Trung bình</Select.Option>
              <Select.Option value="low">Thấp</Select.Option>
            </Select>
          </Col>
          
          <Col xs={24} sm={12} lg={6}>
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
          
          <Col xs={24} sm={24} lg={2}>
            <Space>
              <Button
                icon={<ReloadOutlined />}
                onClick={fetchReports}
                title="Làm mới"
              />
              <Button
                icon={<FilterOutlined />}
                onClick={clearFilters}
                title="Xóa bộ lọc"
              />
            </Space>
          </Col>
        </Row>
      </Card>

      <Card className={styles.tableCard}>
        <Table
          columns={columns}
          dataSource={reports}
          rowKey="id"
          loading={loading}
          pagination={getAntdPagination({ total, page, limit: pageSize })}
          scroll={{ x: 1200 }}
          onChange={(pagination, filters, sorter) => {
            if (pagination.current && pagination.pageSize) {
              handlePageChange(pagination.current, pagination.pageSize);
            }
          }}
        />
      </Card>
    </div>
  );
};

export default ReportList;