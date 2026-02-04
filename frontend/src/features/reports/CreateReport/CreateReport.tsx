import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  Form,
  Input,
  Button,
  Select,
  Upload,
  message,
  Row,
  Col,
  Typography,
  Steps,
  InputNumber,
} from 'antd';
import {
  ArrowLeftOutlined,
  UploadOutlined,
  EnvironmentOutlined,
  AimOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import type { UploadFile } from 'antd';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { useTranslation } from 'react-i18next';
import { reportsAPI } from '@/api/reports.api';
import { locationsAPI } from '@/api/locations.api';
import styles from './CreateReport.module.scss';

const { Title } = Typography;
const { TextArea } = Input;
const { Step } = Steps;

const CreateReport: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [provinces, setProvinces] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [wards, setWards] = useState<any[]>([]);

  useEffect(() => {
    fetchProvinces();
  }, []);

  const fetchProvinces = async () => {
    try {
      const response = await locationsAPI.getProvinces();
      setProvinces(response.data);
    } catch (error) {
      console.error('Failed to fetch provinces:', error);
    }
  };

  const fetchDistricts = async (provinceId: string) => {
    try {
      const response = await locationsAPI.getDistricts(provinceId);
      setDistricts(response.data);
      setWards([]);
      form.setFieldsValue({ district: undefined, ward: undefined });
    } catch (error) {
      console.error('Failed to fetch districts:', error);
    }
  };

  const fetchWards = async (districtId: string) => {
    try {
      const response = await locationsAPI.getWards(districtId);
      setWards(response.data);
      form.setFieldsValue({ ward: undefined });
    } catch (error) {
      console.error('Failed to fetch wards:', error);
    }
  };

  const nextStep = async () => {
    try {
      if (currentStep === 0) {
        await form.validateFields(['description', 'province', 'district']);
      } else if (currentStep === 1) {
        await form.validateFields(['latitude', 'longitude']);
      }
      setCurrentStep(currentStep + 1);
    } catch (error) {
      // Validation failed
    }
  };

  const prevStep = () => {
    setCurrentStep(currentStep - 1);
  };

  const onFinish = async () => {
    try {
      setLoading(true);
      
      // Get ALL form values
      const values = form.getFieldsValue(true);
      
      // Get province and district names
      const province = provinces.find(p => p.id === values.province)?.name;
      const district = districts.find(d => d.id === values.district)?.name;
      const ward = wards.find(w => w.id === values.ward)?.name;

      const formData = new FormData();
      formData.append('description', values.description);
      formData.append('latitude', String(values.latitude));
      formData.append('longitude', String(values.longitude));
      formData.append('province', province || '');
      formData.append('district', district || '');
      
      if (ward) formData.append('ward', ward);
      if (values.address) formData.append('address', values.address);
      if (values.waterSourceId) formData.append('waterSourceId', values.waterSourceId);
      
      // Append image if exists
      if (fileList.length > 0 && fileList[0].originFileObj) {
        formData.append('report_image', fileList[0].originFileObj);
      }

      console.log('Submitting report data (FormData)');
      await reportsAPI.create(formData as any);
      message.success(t('messages.createSuccess'));
      navigate('/reports');
    } catch (error: any) {
      console.error('Failed to create report:', error);
      const errorMsg = error.response?.data?.message || error.message || t('messages.createFailed');
      message.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          form.setFieldsValue({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          message.success(t('messages.locationFetchedSuccess'));
        },
        () => {
          message.error(t('messages.locationFetchedFailed'));
        }
      );
    } else {
      message.error(t('messages.geolocationNotSupported'));
    }
  };

  return (
    <div className={styles.createReport}>
      <div className="page-header">
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate('/reports')}
        >
          {t('common.back')}
        </Button>
      </div>

      <Card className={styles.createCard}>
        <Title level={2}>{t('reports.createReport')}</Title>
        <p className={styles.subtitle}>
          {t('reports.subtitle')}
        </p>

        <Steps current={currentStep} className={styles.steps}>
          <Step title={t('reports.descriptionStep')} />
          <Step title={t('reports.locationStep')} />
          <Step title={t('common.confirm')} />
        </Steps>

        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          className={styles.createForm}
        >
          {/* Step 1: Description */}
          {currentStep === 0 && (
            <div className={styles.stepContent}>
              <Form.Item
                name="description"
                label={t('reports.description')}
                rules={[
                  { required: true, message: t('validation.descriptionRequired') },
                  { min: 20, message: t('validation.descriptionMinLength') },
                ]}
              >
                <TextArea
                  rows={6}
                  placeholder={t('reports.descriptionPlaceholder')}
                />
              </Form.Item>

              <Row gutter={16}>
                <Col xs={24} md={8}>
                  <Form.Item
                    name="province"
                    label={t('locations.province')}
                    rules={[{ required: true, message: t('validation.provinceRequired') }]}
                  >
                    <Select
                      placeholder={t('locations.selectProvince')}
                      showSearch
                      filterOption={(input, option) =>
                        (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                      }
                      options={provinces.map(p => ({ label: p.name, value: p.id }))}
                      onChange={fetchDistricts}
                    />
                  </Form.Item>
                </Col>

                <Col xs={24} md={8}>
                  <Form.Item
                    name="district"
                    label={t('locations.district')}
                    rules={[{ required: true, message: t('validation.districtRequired') }]}
                  >
                    <Select
                      placeholder={t('locations.selectDistrict')}
                      showSearch
                      filterOption={(input, option) =>
                        (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                      }
                      options={districts.map(d => ({ label: d.name, value: d.id }))}
                      onChange={fetchWards}
                      disabled={!districts.length}
                    />
                  </Form.Item>
                </Col>

                <Col xs={24} md={8}>
                  <Form.Item name="ward" label={t('locations.ward')}>
                    <Select
                      placeholder={t('locations.selectWard')}
                      showSearch
                      filterOption={(input, option) =>
                        (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                      }
                      options={wards.map(w => ({ label: w.name, value: w.id }))}
                      disabled={!wards.length}
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item name="address" label={t('reports.specificAddress')}>
                <Input placeholder={t('reports.specificAddressPlaceholder')} />
              </Form.Item>

              <Button type="primary" onClick={nextStep} block>
                {t('common.next')}
              </Button>
            </div>
          )}

          {/* Step 2: Location */}
          {currentStep === 1 && (
            <div className={styles.stepContent}>
              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item
                    name="latitude"
                    label={t('reports.latitude')}
                    rules={[
                      { required: true, message: t('validation.latitudeRequired') },
                      {
                        type: 'number',
                        min: -90,
                        max: 90,
                        message: t('validation.latitudeRange'),
                      },
                    ]}
                  >
                    <InputNumber
                      style={{ width: '100%' }}
                      placeholder="10.762622"
                      step={0.000001}
                      precision={6}
                    />
                  </Form.Item>
                </Col>

                <Col xs={24} md={12}>
                  <Form.Item
                    name="longitude"
                    label={t('reports.longitude')}
                    rules={[
                      { required: true, message: t('validation.longitudeRequired') },
                      {
                        type: 'number',
                        min: -180,
                        max: 180,
                        message: 'Kinh độ phải từ -180 đến 180!',
                      },
                    ]}
                  >
                    <InputNumber
                      style={{ width: '100%' }}
                      placeholder="106.660172"
                      step={0.000001}
                      precision={6}
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Button
                icon={<EnvironmentOutlined />}
                onClick={getCurrentLocation}
                block
                style={{ marginBottom: 16 }}
              >
                Lấy vị trí hiện tại
              </Button>

              <Form.Item label="Hình ảnh" extra="Tối đa 5 hình ảnh, mỗi ảnh tối đa 5MB">
                <Upload
                  listType="picture-card"
                  fileList={fileList}
                  onChange={({ fileList }) => setFileList(fileList)}
                  beforeUpload={() => false}
                  maxCount={5}
                >
                  {fileList.length < 5 && (
                    <div>
                      <UploadOutlined />
                      <div style={{ marginTop: 8 }}>Tải ảnh</div>
                    </div>
                  )}
                </Upload>
              </Form.Item>

              <Row gutter={16}>
                <Col span={12}>
                  <Button onClick={prevStep} block>
                    Quay lại
                  </Button>
                </Col>
                <Col span={12}>
                  <Button type="primary" onClick={nextStep} block>
                    Tiếp theo
                  </Button>
                </Col>
              </Row>
            </div>
          )}

          {/* Step 3: Confirm */}
          {currentStep === 2 && (
            <div className={styles.stepContent}>
              <Card title="Xác nhận thông tin" className={styles.confirmCard}>
                <p><strong>Mô tả:</strong></p>
                <p>{form.getFieldValue('description')}</p>
                
                <p><strong>Vị trí:</strong></p>
                <p>
                  {provinces.find(p => p.id === form.getFieldValue('province'))?.name},{' '}
                  {districts.find(d => d.id === form.getFieldValue('district'))?.name}
                  {form.getFieldValue('ward') && 
                    `, ${wards.find(w => w.id === form.getFieldValue('ward'))?.name}`}
                </p>
                
                {form.getFieldValue('address') && (
                  <>
                    <p><strong>Địa chỉ:</strong></p>
                    <p>{form.getFieldValue('address')}</p>
                  </>
                )}
                
                <p><strong>Tọa độ:</strong></p>
                <p>
                  {form.getFieldValue('latitude')}, {form.getFieldValue('longitude')}
                </p>
                
                {fileList.length > 0 && (
                  <>
                    <p><strong>Hình ảnh:</strong></p>
                    <p>{fileList.length} ảnh đã chọn</p>
                  </>
                )}
              </Card>

              <Row gutter={16} style={{ marginTop: 24 }}>
                <Col span={12}>
                  <Button onClick={prevStep} block>
                    Quay lại
                  </Button>
                </Col>
                <Col span={12}>
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    block
                  >
                    Tạo báo cáo
                  </Button>
                </Col>
              </Row>
            </div>
          )}
        </Form>
      </Card>
    </div>
  );
};

export default CreateReport;