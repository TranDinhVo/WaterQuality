import React, { useState } from 'react';
import {
  Card,
  Form,
  Input,
  Button,
  Avatar,
  Upload,
  message,
  Tabs,
  Descriptions,
  Row,
  Col,
  Typography,
  Divider,
} from 'antd';
import {
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  LockOutlined,
  CameraOutlined,
} from '@ant-design/icons';
import type { UploadProps } from 'antd';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/hooks/useAuth';
import { authAPI } from '@/api/auth.api';
import styles from './Profile.module.scss';
import { useDispatch } from 'react-redux';
import { updateUser } from '@/features/auth/authSlice';

const { Title } = Typography;
const { TabPane } = Tabs;

const Profile: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [form] = Form.useForm();
  const [passwordForm] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string>();
  const dispatch = useDispatch();

  // Update form when user data is loaded
  React.useEffect(() => {
    if (user) {
      form.setFieldsValue({
        fullName: (user as any).fullName || user.full_name,
        email: user.email,
        phone: user.phone,
      });
      const avatarValue = (user as any).avatarUrl || user.avatar_url;
      if (avatarValue) {
        setAvatarUrl(avatarValue);
      }
    }
  }, [user, form]);

  const handleUpdateProfile = async (values: any) => {
    try {
      setLoading(true);
      const updateData = {
        fullName: values.fullName,
        phone: values.phone || undefined,
        avatarUrl: avatarUrl || undefined,
      };
      console.log('Updating profile with:', updateData);
      const response = await authAPI.updateProfile(updateData);
      console.log('Update response:', response);
      
      if (response && response.data) {
        // Update Redux store and LocalStorage
        const updatedUser = response.data; // Response.data is the user object from backend
        dispatch(updateUser(updatedUser));
        message.success(t('profile.updateSuccess'));
      } else {
        message.success(t('profile.updateSuccess'));
        setTimeout(() => window.location.reload(), 1000);
      }
    } catch (error: any) {
      console.error('Update error:', error);
      console.error('Error response:', error?.response);
      message.error(error?.response?.data?.message || (error as any).message || t('profile.updateFailed'));
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (values: any) => {
    try {
      setLoading(true);
      await authAPI.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      message.success(t('profile.changePasswordSuccess'));
      passwordForm.resetFields();
    } catch (error) {
      message.error(t('profile.changePasswordFailed'));
    } finally {
      setLoading(false);
    }
  };

  const uploadProps: UploadProps = {
    beforeUpload: (file) => {
      const isImage = file.type.startsWith('image/');
      if (!isImage) {
        message.error(t('common.error'));
        return false;
      }
      const isLt2M = file.size / 1024 / 1024 < 2;
      if (!isLt2M) {
        message.error(t('common.error'));
        return false;
      }
      // Convert to base64 and show preview
      const reader = new FileReader();
      reader.onload = () => {
        setAvatarUrl(reader.result as string);
        message.success(t('common.success'));
      };
      reader.readAsDataURL(file);
      return false;
    },
  };

  const getRoleLabel = (role: string) => {
    return t(`admin.userRole.${role}`);
  };

  return (
    <div className={styles.profilePage}>
      <Title level={2}>{t('profile.title')}</Title>
      
      <Row gutter={[24, 24]}>
        <Col xs={24} lg={8}>
          <Card className={styles.profileCard}>
            <div className={styles.profileAvatar}>
              <Avatar size={120} icon={<UserOutlined />} src={avatarUrl} />
              <Upload {...uploadProps} showUploadList={false}>
                <Button
                  className={styles.avatarUploadBtn}
                  icon={<CameraOutlined />}
                  shape="circle"
                />
              </Upload>
            </div>
            
            <div className={styles.profileInfo}>
              <Title level={4}>{(user as any)?.fullName || user?.full_name}</Title>
              <p className={styles.profileRole}>{(user as any)?.roleDisplay || getRoleLabel(user?.role || '')}</p>
            </div>

            <Divider />

            <Descriptions column={1} size="small">
              <Descriptions.Item label={t('auth.email')}>
                {user?.email}
              </Descriptions.Item>
              <Descriptions.Item label={t('auth.username')}>
                {user?.username}
              </Descriptions.Item>
              {user?.phone && (
                <Descriptions.Item label={t('auth.phone')}>
                  {user.phone}
                </Descriptions.Item>
              )}
              {((user as any)?.agencyName || user?.agency_name) && (
                <Descriptions.Item label={t('admin.userRole.agency')}>
                  {(user as any)?.agencyName || user?.agency_name}
                </Descriptions.Item>
              )}
              {((user as any)?.managedArea || user?.managed_area) && (
                <Descriptions.Item label={t('common.location')}>
                  {(user as any)?.managedArea || user?.managed_area}
                </Descriptions.Item>
              )}
            </Descriptions>
          </Card>
        </Col>

        <Col xs={24} lg={16}>
          <Card className={styles.settingsCard}>
            <Tabs defaultActiveKey="profile">
              <TabPane tab={t('profile.updateProfile')} key="profile">
                <Form
                  form={form}
                  layout="vertical"
                  onFinish={handleUpdateProfile}
                  initialValues={{
                    fullName: user?.full_name,
                    email: user?.email,
                    phone: user?.phone,
                  }}
                >
                  <Form.Item
                    name="fullName"
                    label={t('auth.fullName')}
                    rules={[{ required: true, message: t('validation.required') }]}
                  >
                    <Input prefix={<UserOutlined />} placeholder={t('auth.fullName')} />
                  </Form.Item>

                  <Form.Item
                    name="email"
                    label={t('auth.email')}
                    rules={[
                      { required: true, message: t('validation.required') },
                      { type: 'email', message: t('validation.email') },
                    ]}
                  >
                    <Input prefix={<MailOutlined />} placeholder={t('auth.email')} disabled />
                  </Form.Item>

                  <Form.Item
                    name="phone"
                    label={t('auth.phone')}
                  >
                    <Input prefix={<PhoneOutlined />} placeholder={t('auth.phone')} />
                  </Form.Item>

                  <Form.Item>
                    <Button type="primary" htmlType="submit" loading={loading}>
                      {t('common.update')}
                    </Button>
                  </Form.Item>
                </Form>
              </TabPane>

              <TabPane tab={t('profile.changePassword')} key="password">
                <Form
                  form={passwordForm}
                  layout="vertical"
                  onFinish={handleChangePassword}
                >
                  <Form.Item
                    name="currentPassword"
                    label={t('profile.currentPassword')}
                    rules={[{ required: true, message: t('validation.required') }]}
                  >
                    <Input.Password
                      prefix={<LockOutlined />}
                      placeholder={t('profile.currentPassword')}
                    />
                  </Form.Item>

                  <Form.Item
                    name="newPassword"
                    label={t('profile.newPassword')}
                    rules={[
                      { required: true, message: t('validation.required') },
                      { min: 8, message: t('validation.minLength', { min: 8 }) },
                    ]}
                    hasFeedback
                  >
                    <Input.Password
                      prefix={<LockOutlined />}
                      placeholder={t('profile.newPassword')}
                    />
                  </Form.Item>

                  <Form.Item
                    name="confirmPassword"
                    label={t('profile.confirmPassword')}
                    dependencies={['newPassword']}
                    rules={[
                      { required: true, message: t('validation.required') },
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          if (!value || getFieldValue('newPassword') === value) {
                            return Promise.resolve();
                          }
                          return Promise.reject(new Error(t('validation.passwordMismatch')));
                        },
                      }),
                    ]}
                    hasFeedback
                  >
                    <Input.Password
                      prefix={<LockOutlined />}
                      placeholder={t('profile.confirmPassword')}
                    />
                  </Form.Item>

                  <Form.Item>
                    <Button type="primary" htmlType="submit" loading={loading}>
                      {t('profile.changePassword')}
                    </Button>
                  </Form.Item>
                </Form>
              </TabPane>
            </Tabs>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Profile;