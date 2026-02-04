import React, { useState, useEffect } from 'react';
import { Form, Input, Select, Button, InputNumber, message, Row, Col } from 'antd';
import { useNavigate } from 'react-router-dom';
import { waterSourcesAPI } from '@/api/waterSources.api';
import { locationsAPI } from '@/api/locations.api';
import { useTranslation } from 'react-i18next';
import type { Province, District, Ward } from '@/types/api.types';
import styles from './SourceForm.module.scss';

const { TextArea } = Input;
const { Option } = Select;

interface SourceFormProps {
  initialData?: any;
  onSuccess?: () => void;
}

const SourceForm: React.FC<SourceFormProps> = ({ initialData, onSuccess }) => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const isEditMode = !!initialData;

  // Location states
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [wards, setWards] = useState<Ward[]>([]);
  const [selectedProvince, setSelectedProvince] = useState<string>();
  const [selectedDistrict, setSelectedDistrict] = useState<string>();
  const [provinceNames, setProvinceNames] = useState<Record<string, string>>({});
  const [districtNames, setDistrictNames] = useState<Record<string, string>>({});
  const [wardNames, setWardNames] = useState<Record<string, string>>({});

  const waterTypes = [
    { value: 'river', label: t('waterSources.types.river') },
    { value: 'lake', label: t('waterSources.types.lake') },
    { value: 'canal', label: t('waterSources.types.canal') },
    { value: 'well', label: t('waterSources.types.well') },
    { value: 'stream', label: t('waterSources.types.stream') },
  ];

  // Load provinces on mount
  useEffect(() => {
    fetchProvinces();
  }, []);

  // Load districts when province changes
  useEffect(() => {
    if (selectedProvince) {
      // Find province ID by name if selectedProvince is a name
      // BUT wait, Antd Select value is Province ID.
      // If we are editing, initialData has province NAME.
      // We need to resolve Name -> ID to fetch districts.
      
      // Since we only store Names in DB, we need to find the ID corresponding to the Name.
      // Or we can just fetch all attributes and find it.
      // Actually, standard approach:
      // 1. Fetch Provinces -> have list of {id, name}
      // 2. If initialData.province (Name) exists, find p.id where p.name == initialData.province
      // 3. Set selectedProvince(p.id) -> triggers fetchDistricts(p.id)
      
      fetchDistricts(selectedProvince);
    } else {
      setDistricts([]);
      setWards([]);
    }
  }, [selectedProvince]);

  // Load wards when district changes
  useEffect(() => {
    if (selectedDistrict) {
      fetchWards(selectedDistrict);
    } else {
      setWards([]);
    }
  }, [selectedDistrict]);

  const fetchProvinces = async () => {
    try {
      const response = await locationsAPI.getProvinces();
      // API returns response.data which is Province[]
      // @ts-ignore
      const provs = response.data || response || [];
      setProvinces(provs);
      
      // If editing and we have initial Province Name, we need to find its ID to set selectedProvince
      if (initialData?.province) {
        const prov = provs.find((p: any) => p.name === initialData.province);
        if (prov) {
          setSelectedProvince(prov.id);
        }
      }
    } catch (error) {
      console.error('Failed to fetch provinces:', error);
      message.error('Không thể tải danh sách tỉnh/thành');
    }
  };

  const fetchDistricts = async (provinceId: string) => {
    try {
      const response = await locationsAPI.getDistricts(provinceId);
       // @ts-ignore
      const dists = response.data || response || [];
      setDistricts(dists);
      
      // If editing, find district ID
      if (initialData?.district) {
         const dist = dists.find((d: any) => d.name === initialData.district);
         if (dist) {
           setSelectedDistrict(dist.id);
         }
      }
    } catch (error) {
      console.error('Failed to fetch districts:', error);
    }
  };

  const fetchWards = async (districtId: string) => {
    try {
      const response = await locationsAPI.getWards(districtId);
       // @ts-ignore
      const w = response.data || response || [];
      setWards(w);
    } catch (error) {
      console.error('Failed to fetch wards:', error);
    }
  };

  const handleProvinceChange = (value: string, option: any) => {
    // value is ID
    setSelectedProvince(value);
    // Set form field to Name
    form.setFieldsValue({ 
      province: option.children,
      district: undefined, 
      ward: undefined 
    });
  };

  const handleDistrictChange = (value: string, option: any) => {
    // value is ID
    setSelectedDistrict(value);
    // Set form field to Name
    form.setFieldsValue({ 
      district: option.children,
      ward: undefined 
    });
  };

  const handleWardChange = (value: string, option: any) => {
     // value is ID. Form needs Name.
    form.setFieldsValue({ 
      ward: option.children
    });
  };

  const handleSubmit = async (values: any) => {
    try {
      setLoading(true);
      
      // Prepare payload
      const payload = {
        ...values,
        type: values.type || 'river',
        ward: values.ward || undefined,
        address: values.address || undefined,
        description: values.description || undefined,
        capacity: values.capacity ? Number(values.capacity) : undefined,
      };

      if (isEditMode && initialData?.id) {
        // Update existing source
        await waterSourcesAPI.update(initialData.id, payload);
        message.success('Cập nhật nguồn nước thành công!');
      } else {
        // Create new source
        await waterSourcesAPI.create(payload);
        message.success('Tạo nguồn nước thành công!');
      }
      form.resetFields();
      
      if (onSuccess) {
        onSuccess();
      } else {
        navigate('/water-sources');
      }
    } catch (error: any) {
      console.error('Submit error:', error);
      const errorMsg = error.response?.data?.message || `${isEditMode ? 'Cập nhật' : 'Tạo'} nguồn nước thất bại!`;
      message.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={initialData || {
          type: 'river',
          latitude: 10.7769,
          longitude: 106.7009,
        }}
      >
        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              label="Tên nguồn nước"
              name="name"
              rules={[{ required: true, message: 'Vui lòng nhập tên nguồn nước!' }]}
            >
              <Input placeholder="Ví dụ: Sông Sài Gòn" />
            </Form.Item>
          </Col>

          <Col xs={24} md={12}>
            <Form.Item
              label="Loại nguồn nước"
              name="type"
              rules={[{ required: true, message: 'Vui lòng chọn loại nguồn nước!' }]}
            >
              <Select placeholder="Chọn loại nguồn nước">
                {waterTypes.map(type => (
                  <Option key={type.value} value={type.value}>
                    {type.label}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              label={t('waterSources.province')}
              name="province"
              rules={[{ required: true, message: t('validation.provinceRequired') }]}
            >
              <Select
                placeholder={t('locations.selectProvince')}
                onChange={handleProvinceChange}
                showSearch
                filterOption={(input, option) =>
                  String(option?.children || '').toLowerCase().includes(input.toLowerCase())
                }
              >
                {provinces.map(province => (
                  <Option key={province.id} value={province.id}>
                    {province.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} md={12}>
            <Form.Item
              label={t('waterSources.district')}
              name="district"
              rules={[{ required: true, message: t('validation.districtRequired') }]}
            >
              <Select
                placeholder={t('locations.selectDistrict')}
                onChange={handleDistrictChange}
                disabled={!selectedProvince}
                showSearch
                filterOption={(input, option) =>
                  (option?.children as string).toLowerCase().includes(input.toLowerCase())
                }
              >
                {districts.map(district => (
                  <Option key={district.id} value={district.id}>
                    {district.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} md={8}>
            <Form.Item
              label={t('waterSources.ward')}
              name="ward"
            >
              <Select
                placeholder={t('locations.selectWard')}
                onChange={handleWardChange}
                disabled={!selectedDistrict}
                showSearch
                allowClear
                filterOption={(input, option) =>
                  String(option?.children || '').toLowerCase().includes(input.toLowerCase())
                }
              >
                {wards.map(ward => (
                  <Option key={ward.id} value={ward.id}>
                    {ward.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} md={8}>
            <Form.Item
              label="Phường/Xã"
              name="ward"
            >
              <Input placeholder="Ví dụ: Phường Bến Nghé" />
            </Form.Item>
          </Col>

          <Col xs={24} md={16}>
            <Form.Item
              label="Địa chỉ cụ thể"
              name="address"
            >
              <Input placeholder="Ví dụ: Đường Nguyễn Huệ" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              label="Vĩ độ (Latitude)"
              name="latitude"
              rules={[
                { required: true, message: 'Vui lòng nhập vĩ độ!' },
                { type: 'number', min: -90, max: 90, message: 'Vĩ độ phải từ -90 đến 90!' }
              ]}
            >
              <InputNumber
                style={{ width: '100%' }}
                placeholder="10.7769"
                step={0.0001}
                precision={8}
              />
            </Form.Item>
          </Col>

          <Col xs={24} md={12}>
            <Form.Item
              label="Kinh độ (Longitude)"
              name="longitude"
              rules={[
                { required: true, message: 'Vui lòng nhập kinh độ!' },
                { type: 'number', min: -180, max: 180, message: 'Kinh độ phải từ -180 đến 180!' }
              ]}
            >
              <InputNumber
                style={{ width: '100%' }}
                placeholder="106.7009"
                step={0.0001}
                precision={8}
              />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          label="Mô tả"
          name="description"
        >
          <TextArea
            rows={4}
            placeholder="Mô tả chi tiết về nguồn nước..."
          />
        </Form.Item>

        <Form.Item
          label="Dung tích (m³)"
          name="capacity"
        >
          <InputNumber
            style={{ width: '100%' }}
            placeholder="50000"
            min={0}
          />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading} size="large">
            {isEditMode ? 'Cập nhật nguồn nước' : 'Tạo nguồn nước'}
          </Button>
        </Form.Item>
      </Form>
  );
};

export default SourceForm;
