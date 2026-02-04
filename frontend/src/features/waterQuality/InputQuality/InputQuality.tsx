import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  Form,
  Input,
  Button,
  Select,
  DatePicker,
  InputNumber,
  message,
  Row,
  Col,
  Typography,
  Divider,
  Alert,
} from 'antd';
import { ArrowLeftOutlined, ExperimentOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { waterSourcesAPI } from '@/api/waterSources.api';
import { waterQualityAPI } from '@/api/waterQuality.api';
import styles from './InputQuality.module.scss';

const { Title } = Typography;
const { TextArea } = Input;

const InputQuality: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [sources, setSources] = useState<any[]>([]);

  useEffect(() => {
    fetchSources();
  }, []);

  const fetchSources = async () => {
      try {
      const response = await waterSourcesAPI.getAll({}, { limit: 1000 });
      let items: any[] = [];
      
      const raw = (response as any).data || response;
      if (Array.isArray(raw)) {
        items = raw;
      } else if (raw && typeof raw === 'object') {
        if (Array.isArray(raw.data)) items = raw.data;
        else if (Array.isArray(raw.items)) items = raw.items;
        // Check one level deeper if nested in 'data'
        else if (raw.data && Array.isArray(raw.data.data)) items = raw.data.data;
      }
      
      console.log('Fetched sources:', items);
      setSources(items);
    } catch (error) {
      console.error('Failed to fetch sources:', error);
      message.error('Không thể tải danh sách nguồn nước');
    }
  };

  const onFinish = async (values: any) => {
    try {
      setLoading(true);
      const data = {
        waterSourceId: values.waterSourceId,
        measuredAt: values.measuredAt.format('YYYY-MM-DDTHH:mm:ss'),
        ph: values.ph,
        turbidity: values.turbidity,
        cod: values.cod,
        bod: values.bod,
        coliform: values.coliform,
        asen: values.asen,
        lead: values.lead,
        dissolved_oxygen: values.dissolved_oxygen,
        temperature: values.temperature,
        notes: values.notes,
      };

      await waterQualityAPI.create(data);
      message.success('Nhập dữ liệu thành công!');
      navigate('/water-quality');
    } catch (error) {
      console.error('Failed to input quality:', error);
      message.error('Nhập dữ liệu thất bại!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.inputQuality}>
      <div className={styles.pageHeader}>
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate('/water-quality')}
        >
          Quay lại
        </Button>
      </div>

      <Card className={styles.inputCard}>
        <div className={styles.cardHeader}>
          <ExperimentOutlined className={styles.headerIcon} />
          <div>
            <Title level={2}>Nhập dữ liệu chất lượng nước</Title>
            <p>Nhập các thông số đo được từ phòng thí nghiệm</p>
          </div>
        </div>

        <Alert
          message="Lưu ý"
          description="Hệ thống sẽ tự động đánh giá chất lượng nước và tạo cảnh báo nếu các thông số vượt ngưỡng"
          type="info"
          showIcon
          style={{ marginBottom: 24 }}
        />

        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            measuredAt: dayjs(),
          }}
        >
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name="waterSourceId"
                label="Nguồn nước"
                rules={[{ required: true, message: 'Vui lòng chọn nguồn nước!' }]}
              >
                <Select
                  placeholder="Chọn nguồn nước"
                  showSearch
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  options={sources.map(s => ({
                    label: s.district ? `${s.name} - ${s.district}` : s.name,
                    value: s.id,
                  }))}
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                name="measuredAt"
                label="Thời gian đo"
                rules={[{ required: true, message: 'Vui lòng chọn thời gian!' }]}
              >
                <DatePicker
                  showTime
                  format="DD/MM/YYYY HH:mm"
                  style={{ width: '100%' }}
                  placeholder="Chọn thời gian đo"
                />
              </Form.Item>
            </Col>
          </Row>

          <Divider>Các thông số chất lượng</Divider>

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name="ph"
                label="pH"
                tooltip="Độ pH của nước (6.5 - 8.5 là an toàn)"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="Ví dụ: 7.0"
                  step={0.1}
                  min={0}
                  max={14}
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                name="turbidity"
                label="Độ đục (NTU)"
                tooltip="Độ đục của nước (< 25 NTU là an toàn)"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="Ví dụ: 5.0"
                  min={0}
                  max={2000}
                  step={0.1}
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                name="cod"
                label="COD (mg/L)"
                tooltip="Chemical Oxygen Demand (< 50 mg/L)"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="Ví dụ: 10.0"
                  min={0}
                  max={1000}
                  step={0.1}
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                name="bod"
                label="BOD (mg/L)"
                tooltip="Biological Oxygen Demand (< 25 mg/L)"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="Ví dụ: 5.0"
                  min={0}
                  max={1000}
                  step={0.1}
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                name="coliform"
                label="Coliform (MPN/100mL)"
                tooltip="Vi khuẩn Coliform (< 2500 MPN/100mL)"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="Ví dụ: 100"
                  min={0}
                  max={10000000}
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                name="asen"
                label="Asen (mg/L)"
                tooltip="Hàm lượng Asen (< 0.01 mg/L)"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="Ví dụ: 0.005"
                  min={0}
                  max={100}
                  step={0.001}
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                name="lead"
                label="Chì (mg/L)"
                tooltip="Hàm lượng Chì (< 0.01 mg/L)"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="Ví dụ: 0.002"
                  min={0}
                  max={100}
                  step={0.001}
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                name="dissolved_oxygen"
                label="Oxy hòa tan (mg/L)"
                tooltip="Dissolved Oxygen (> 4 mg/L)"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="Ví dụ: 6.5"
                  min={0}
                  max={50}
                  step={0.1}
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                name="temperature"
                label="Nhiệt độ (°C)"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="Ví dụ: 28.0"
                  min={0}
                  max={50}
                  step={0.1}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="notes" label="Ghi chú">
            <TextArea
              rows={4}
              placeholder="Ghi chú thêm về điều kiện đo, thiết bị sử dụng..."
            />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              size="large"
              block
            >
              Lưu dữ liệu
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default InputQuality;