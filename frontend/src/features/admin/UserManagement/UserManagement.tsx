import React, { useState, useEffect } from 'react';
import {
  Table,
  Card,
  Button,
  Tag,
  Space,
  Modal,
  Form,
  Input,
  Select,
  message,
  Typography,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  LockOutlined,
  UnlockOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { useTranslation } from 'react-i18next';
import { adminAPI } from '@/api/admin.api';
import { usePagination } from '@/hooks/usePagination';
import { formatDateTime } from '@/utils/formatters';
import type { User } from '@/types/api.types';
import styles from './UserManagement.module.scss';

const { Title } = Typography;

const UserManagement: React.FC = () => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const { page, pageSize, handlePageChange, getAntdPagination } = usePagination();
  
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  useEffect(() => {
    fetchUsers();
  }, [page, pageSize]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.users.getAll({ page, limit: pageSize });
      setUsers(response.data);
      setTotal(response.pagination.total);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingUser(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    // Map snake_case from API to camelCase for Form
    form.setFieldsValue({
      ...user,
      fullName: (user as any).full_name, // Map full_name to fullName
    });
    setModalVisible(true);
  };

  const handleSubmit = async (values: any) => {
    try {
      if (editingUser) {
        await adminAPI.users.update(editingUser.id, values);
        message.success(t('messages.updateSuccess'));
      } else {
        await adminAPI.users.create(values);
        message.success(t('messages.createSuccess'));
      }
      setModalVisible(false);
      fetchUsers();
    } catch (error) {
      message.error(editingUser ? t('messages.updateFailed') : t('messages.createFailed'));
    }
  };

  const handleDelete = (user: User) => {
    Modal.confirm({
      title: t('messages.deleteConfirm'),
      content: `${t('admin.deleteUser')}: "${user.full_name}"?`,
      okText: t('common.delete'),
      okType: 'danger',
      cancelText: t('common.cancel'),
      onOk: async () => {
        try {
          await adminAPI.users.delete(user.id);
          message.success(t('messages.deleteSuccess'));
          fetchUsers();
        } catch (error) {
          message.error(t('messages.deleteFailed'));
        }
      },
    });
  };

  const handleToggleLock = async (user: User) => {
    try {
      if (user.status === 'locked') {
        await adminAPI.users.unlock(user.id);
        message.success(t('admin.unlockUser') + ' ' + t('common.success').toLowerCase());
      } else {
        await adminAPI.users.lock(user.id);
        message.success(t('admin.lockUser') + ' ' + t('common.success').toLowerCase());
      }
      fetchUsers();
    } catch (error) {
      message.error(t('common.error'));
    }
  };

  const columns: ColumnsType<User> = [
    {
      title: t('auth.username'),
      dataIndex: 'username',
      key: 'username',
    },
    {
      title: t('auth.fullName'),
      dataIndex: 'full_name',
      key: 'full_name',
    },
    {
      title: t('auth.email'),
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: t('admin.role'),
      dataIndex: 'role',
      key: 'role',
      render: (role: string) => {
        const config: Record<string, { color: string }> = {
          admin: { color: 'red' },
          agency: { color: 'blue' },
          user: { color: 'default' },
        };
        return (
          <Tag color={config[role]?.color}>{t(`admin.userRole.${role}`)}</Tag>
        );
      },
    },
    {
      title: t('admin.accountStatus'),
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const config: Record<string, { color: string }> = {
          active: { color: 'green' },
          locked: { color: 'red' },
          inactive: { color: 'default' },
        };
        return (
          <Tag color={config[status]?.color}>{t(`admin.userStatus.${status}`)}</Tag>
        );
      },
    },
    {
      title: t('common.createdAt'),
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date: string) => formatDateTime(date),
    },
    {
      title: t('common.actions'),
      key: 'actions',
      render: (_, record: User) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            {t('common.edit')}
          </Button>
          <Button
            type="link"
            icon={record.status === 'locked' ? <UnlockOutlined /> : <LockOutlined />}
            onClick={() => handleToggleLock(record)}
          >
            {record.status === 'locked' ? t('admin.unlockUser') : t('admin.lockUser')}
          </Button>
          <Button
            type="link"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record)}
          >
            {t('common.delete')}
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className={styles.userManagement}>
      <div className="page-header">
        <Title level={2}>{t('admin.userManagement')}</Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleCreate}
        >
          {t('admin.addUser')}
        </Button>
      </div>

      <Card className={styles.tableCard}>
        <Table
          columns={columns}
          dataSource={users}
          rowKey="id"
          loading={loading}
          pagination={getAntdPagination({ total, page, limit: pageSize })}
        />
      </Card>

      <Modal
        title={editingUser ? t('admin.editUser') : t('admin.addUser')}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="username"
            label={t('auth.username')}
            rules={[{ required: true, message: t('validation.required') }]}
          >
            <Input disabled={!!editingUser} />
          </Form.Item>

          <Form.Item
            name="email"
            label={t('auth.email')}
            rules={[
              { required: true, message: t('validation.required') },
              { type: 'email', message: t('validation.email') },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="fullName"
            label={t('auth.fullName')}
            rules={[{ required: true, message: t('validation.required') }]}
          >
            <Input />
          </Form.Item>

          {!editingUser && (
            <Form.Item
              name="password"
              label={t('auth.password')}
              rules={[
                { required: true, message: t('validation.required') },
                { min: 8, message: t('validation.minLength', { min: 8 }) },
              ]}
            >
              <Input.Password />
            </Form.Item>
          )}

          <Form.Item
            name="role"
            label={t('admin.role')}
            rules={[{ required: true, message: t('validation.required') }]}
          >
            <Select>
              <Select.Option value="user">{t('admin.userRole.user')}</Select.Option>
              <Select.Option value="agency">{t('admin.userRole.agency')}</Select.Option>
              <Select.Option value="admin">{t('admin.userRole.admin')}</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item>
            <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
              <Button onClick={() => setModalVisible(false)}>{t('common.cancel')}</Button>
              <Button type="primary" htmlType="submit">
                {editingUser ? t('common.update') : t('common.create')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default UserManagement;