import React, { useState, useEffect } from 'react';
import {
  Table,
  Card,
  Button,
  InputNumber,
  Form,
  Space,
  Typography,
  message,
  Tabs,
} from 'antd';
import { SaveOutlined, ReloadOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { adminAPI } from '@/api/admin.api';
import { useTranslation } from 'react-i18next';
import type { Threshold } from '@/types/api.types';
import styles from './ThresholdManagement.module.scss';

const { Title } = Typography;
const { TabPane } = Tabs;

interface ThresholdFormData {
  id: string;
  parameter: string;
  safeMin?: number;
  safeMax?: number;
  warningMin?: number;
  warningMax?: number;
  dangerMin?: number;
  dangerMax?: number;
}

const ThresholdManagement: React.FC = () => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [thresholds, setThresholds] = useState<Threshold[]>([]);
  const [editingKey, setEditingKey] = useState<string>('');

  useEffect(() => {
    fetchThresholds();
  }, []);

  const fetchThresholds = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.thresholds.getAll();
      setThresholds(response.data);
    } catch (error) {
      console.error('Failed to fetch thresholds:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (record: Threshold) => {
    form.setFieldsValue({
      id: record.id,
      parameter: record.parameter,
      safeMin: record.safe_min,
      safeMax: record.safe_max,
      warningMin: record.warning_min,
      warningMax: record.warning_max,
      dangerMin: record.danger_min,
      dangerMax: record.danger_max,
    });
    setEditingKey(record.id);
  };

  const handleCancel = () => {
    setEditingKey('');
    form.resetFields();
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);
      
      console.log('Saving threshold - parameter:', values.parameter, 'values:', values);
      
      await adminAPI.thresholds.update(values.parameter, {
        safe_min: values.safeMin,
        safe_max: values.safeMax,
        warning_min: values.warningMin,
        warning_max: values.warningMax,
        danger_min: values.dangerMin,
        danger_max: values.dangerMax,
      });

      message.success(t('messages.updateSuccess'));
      setEditingKey('');
      fetchThresholds();
    } catch (error) {
      console.error('Update threshold error:', error);
      message.error(t('messages.updateFailed'));
    } finally {
      setSaving(false);
    }
  };

  const getParameterLabel = (param: string) => {
    const labels: Record<string, string> = {
      ph: t('waterQuality.ph'),
      turbidity: t('waterQuality.turbidity') + ' (NTU)',
      cod: t('waterQuality.cod') + ' (mg/L)',
      bod: t('waterQuality.bod') + ' (mg/L)',
      coliform: t('waterQuality.coliform') + ' (MPN/100mL)',
      asen: t('waterQuality.asen') + ' (mg/L)',
      lead: t('waterQuality.lead') + ' (mg/L)',
      dissolved_oxygen: t('waterQuality.dissolvedOxygen') + ' (mg/L)',
    };
    return labels[param] || param;
  };

  const columns: ColumnsType<Threshold> = [
    {
      title: t('waterQuality.parameters'),
      dataIndex: 'parameter',
      key: 'parameter',
      fixed: 'left',
      width: 180,
      render: (param: string) => getParameterLabel(param),
    },
    {
      title: t('waterQuality.rating.safe'),
      children: [
        {
          title: 'Min',
          dataIndex: 'safe_min',
          key: 'safe_min',
          width: 100,
          render: (value: number, record: Threshold) =>
            editingKey === record.id ? (
              <Form.Item name="safeMin" style={{ margin: 0 }}>
                <InputNumber size="small" style={{ width: '100%' }} />
              </Form.Item>
            ) : (
              value || '-'
            ),
        },
        {
          title: 'Max',
          dataIndex: 'safe_max',
          key: 'safe_max',
          width: 100,
          render: (value: number, record: Threshold) =>
            editingKey === record.id ? (
              <Form.Item name="safeMax" style={{ margin: 0 }}>
                <InputNumber size="small" style={{ width: '100%' }} />
              </Form.Item>
            ) : (
              value || '-'
            ),
        },
      ],
    },
    {
      title: t('waterQuality.rating.warning'),
      children: [
        {
          title: 'Min',
          dataIndex: 'warning_min',
          key: 'warning_min',
          width: 100,
          render: (value: number, record: Threshold) =>
            editingKey === record.id ? (
              <Form.Item name="warningMin" style={{ margin: 0 }}>
                <InputNumber size="small" style={{ width: '100%' }} />
              </Form.Item>
            ) : (
              value || '-'
            ),
        },
        {
          title: 'Max',
          dataIndex: 'warning_max',
          key: 'warning_max',
          width: 100,
          render: (value: number, record: Threshold) =>
            editingKey === record.id ? (
              <Form.Item name="warningMax" style={{ margin: 0 }}>
                <InputNumber size="small" style={{ width: '100%' }} />
              </Form.Item>
            ) : (
              value || '-'
            ),
        },
      ],
    },
    {
      title: t('waterQuality.rating.danger'),
      children: [
        {
          title: 'Min',
          dataIndex: 'danger_min',
          key: 'danger_min',
          width: 100,
          render: (value: number, record: Threshold) =>
            editingKey === record.id ? (
              <Form.Item name="dangerMin" style={{ margin: 0 }}>
                <InputNumber size="small" style={{ width: '100%' }} />
              </Form.Item>
            ) : (
              value || '-'
            ),
        },
        {
          title: 'Max',
          dataIndex: 'danger_max',
          key: 'danger_max',
          width: 100,
          render: (value: number, record: Threshold) =>
            editingKey === record.id ? (
              <Form.Item name="dangerMax" style={{ margin: 0 }}>
                <InputNumber size="small" style={{ width: '100%' }} />
              </Form.Item>
            ) : (
              value || '-'
            ),
        },
      ],
    },
    {
      title: t('common.actions'),
      key: 'actions',
      fixed: 'right',
      width: 150,
      render: (_, record: Threshold) => {
        const isEditing = editingKey === record.id;
        return isEditing ? (
          <Space>
            <Button
              type="primary"
              size="small"
              icon={<SaveOutlined />}
              onClick={handleSave}
              loading={saving}
            >
              {t('common.save')}
            </Button>
            <Button size="small" onClick={handleCancel}>
              {t('common.cancel')}
            </Button>
          </Space>
        ) : (
          <Button
            type="link"
            size="small"
            disabled={editingKey !== ''}
            onClick={() => handleEdit(record)}
          >
            {t('common.edit')}
          </Button>
        );
      },
    },
  ];

  return (
    <div className={styles.thresholdManagement}>
      <div className="page-header">
        <div className="header-left">
          <Title level={2}>{t('admin.thresholdManagement')}</Title>
          <p>{t('menu.thresholds')}</p>
        </div>
        <Button
          icon={<ReloadOutlined />}
          onClick={fetchThresholds}
          loading={loading}
        >
          {t('common.refresh')}
        </Button>
      </div>

      <Card className={styles.infoCard}>
        <p>
          <strong>{t('common.info')}:</strong> {t('admin.thresholdManagement')}
        </p>
      </Card>

      <Card className={styles.tableCard}>
        <Form form={form} component={false}>
          <Form.Item name="id" hidden>
            <input type="hidden" />
          </Form.Item>
          <Form.Item name="parameter" hidden>
            <input type="hidden" />
          </Form.Item>
          <Table
            columns={columns}
            dataSource={thresholds}
            rowKey="id"
            loading={loading}
            pagination={false}
            scroll={{ x: 1200 }}
            bordered
          />
        </Form>
      </Card>
    </div>
  );
};

export default ThresholdManagement;