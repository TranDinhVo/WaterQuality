import React, { useState } from 'react';
import {
  Card,
  Form,
  Select,
  Switch,
  Button,
  Typography,
  Divider,
  Radio,
  message,
  Row,
  Col,
} from 'antd';
import {
  GlobalOutlined,
  BellOutlined,
  BgColorsOutlined,
  SaveOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/hooks/useLanguage';
import styles from './Settings.module.scss';

const { Title } = Typography;

const Settings: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { changeLanguage } = useLanguage();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  // Load current settings from localStorage
  const currentSettings = {
    language: i18n.language || 'vi',
    theme: localStorage.getItem('theme') || 'light',
    notifications: {
      email: localStorage.getItem('notif_email') !== 'false',
      push: localStorage.getItem('notif_push') !== 'false',
      alerts: localStorage.getItem('notif_alerts') !== 'false',
      reports: localStorage.getItem('notif_reports') !== 'false',
    },
  };

  const handleSave = async (values: any) => {
    try {
      setLoading(true);

      // Save language
      if (values.language !== i18n.language) {
        changeLanguage(values.language);
      }

      // Save theme
      localStorage.setItem('theme', values.theme);
      document.documentElement.setAttribute('data-theme', values.theme);

      // Save notification settings
      localStorage.setItem('notif_email', String(values.notifications?.email ?? true));
      localStorage.setItem('notif_push', String(values.notifications?.push ?? true));
      localStorage.setItem('notif_alerts', String(values.notifications?.alerts ?? true));
      localStorage.setItem('notif_reports', String(values.notifications?.reports ?? true));

      message.success('Đã lưu cài đặt!');
    } catch (error) {
      message.error('Lưu cài đặt thất bại!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.settingsPage}>
      <Title level={2}>Cài đặt</Title>
      <p className={styles.pageDescription}>Tùy chỉnh ứng dụng theo sở thích của bạn</p>

      <Form
        form={form}
        layout="vertical"
        onFinish={handleSave}
        initialValues={currentSettings}
      >
        <Row gutter={[24, 24]}>
          <Col xs={24} lg={12}>
            {/* Language Settings */}
            <Card
              title={
                <span>
                  <GlobalOutlined /> Ngôn ngữ
                </span>
              }
              className={styles.settingsCard}
            >
              <Form.Item
                name="language"
                label="Ngôn ngữ hiển thị"
              >
                <Select>
                  <Select.Option value="vi">🇻🇳 Tiếng Việt</Select.Option>
                  <Select.Option value="en">🇬🇧 English</Select.Option>
                </Select>
              </Form.Item>
            </Card>

            {/* Theme Settings */}
            <Card
              title={
                <span>
                  <BgColorsOutlined /> Giao diện
                </span>
              }
              className={styles.settingsCard}
            >
              <Form.Item
                name="theme"
                label="Chế độ hiển thị"
              >
                <Radio.Group>
                  <Radio.Button value="light">☀️ Sáng</Radio.Button>
                  <Radio.Button value="dark">🌙 Tối</Radio.Button>
                  <Radio.Button value="auto">🔄 Tự động</Radio.Button>
                </Radio.Group>
              </Form.Item>
            </Card>
          </Col>

          <Col xs={24} lg={12}>
            {/* Notification Settings */}
            <Card
              title={
                <span>
                  <BellOutlined /> Thông báo
                </span>
              }
              className={styles.settingsCard}
            >
              <Form.Item
                name={['notifications', 'email']}
                label="Thông báo qua email"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>

              <Form.Item
                name={['notifications', 'push']}
                label="Thông báo đẩy"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>

              <Divider />

              <Form.Item
                name={['notifications', 'alerts']}
                label="Thông báo cảnh báo chất lượng nước"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>

              <Form.Item
                name={['notifications', 'reports']}
                label={t('settings.reportUpdateNotification')}
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Card>
          </Col>
        </Row>

        <div className={styles.settingsActions}>
          <Button
            type="primary"
            htmlType="submit"
            icon={<SaveOutlined />}
            loading={loading}
            size="large"
          >
            Lưu cài đặt
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default Settings;
