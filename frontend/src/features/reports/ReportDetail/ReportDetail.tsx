import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Descriptions,
  Tag,
  Button,
  Space,
  Spin,
  Modal,
  Form,
  Input,
  Select,
  Image,
  Row,
  Col,
  Typography,
  message,
  Timeline,
} from 'antd';
import {
  ArrowLeftOutlined,
  EditOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useTranslation } from 'react-i18next';
import { reportsAPI } from '@/api/reports.api';
import { adminAPI } from '@/api/admin.api';
import { formatDateTime } from '@/utils/formatters';
import { useAuth } from '@/hooks/useAuth';
import type { Report } from '@/types/api.types';
import styles from './ReportDetail.module.scss';

// Fix Leaflet default icon issue
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

// @ts-ignore
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl,
  iconRetinaUrl,
  shadowUrl,
});

const { Title } = Typography;
const { TextArea } = Input;

const ReportDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { hasRole, user } = useAuth();
  const [form] = Form.useForm();

  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState<Report | null>(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [agencies, setAgencies] = useState<any[]>([]);
  const [fileList, setFileList] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [recalculating, setRecalculating] = useState(false);

  useEffect(() => {
    if (id) {
      fetchReport();
      fetchHistory();
    }
  }, [id]);

  useEffect(() => {
    if (hasRole(['admin'])) {
      fetchAgencies();
    }
  }, []);

  const fetchReport = async () => {
    if (!id) return;
    
    try {
      if (!report) setLoading(true);
      const response = await reportsAPI.getById(id);
      setReport(response.data);
    } catch (error) {
      console.error('Failed to fetch report:', error);
      message.error(t('messages.error'));
    } finally {
      setLoading(false);
    }
  };

  const fetchAgencies = async () => {
    try {
      const response = await adminAPI.users.getAll({ role: 'agency' });
      // Depending on API response structure, adjust access. 
      // admin.api.ts returns UserListResponse which is ListResponse<User>
      // structure: { data: User[], meta: ... } or just User[] depending on interceptor/response.
      // Based on admin.api.ts: return axiosInstance.get... which usually returns the axois response. data inside data.
      // But common.types ListResponse has data property.
      // Let's assume response.data is the ListResponse object, so response.data.data is the array.
      // The axios interceptor likely unwraps, so response here is the ListResponse object
      // Its .data property holds the array of users.
      setAgencies((response as any).data || []);
    } catch (error) {
      console.error('Failed to fetch agencies:', error);
    }
  };

  const fetchHistory = async () => {
    if (!id) return;
    try {
      const response = await reportsAPI.getHistory(id);
      setHistory((response as any).data || []);
    } catch (error) {
      console.error('Failed to fetch history:', error);
    }
  };

  const handleUpdate = async (values: any) => {
    if (!id) return;
    
    try {
      setUpdating(true);
      const formData = new FormData();
      
      formData.append('status', values.status);
      if (values.processingNotes) formData.append('processingNotes', values.processingNotes);
      if (values.assignedTo) formData.append('assignedTo', values.assignedTo);
      // If resolution params are filled
      if (values.resolutionParams) {
          formData.append('resolutionParams', JSON.stringify(values.resolutionParams));
      }
      
      // Handle Proof Image
      if (fileList.length > 0) {
        formData.append('proofImage', fileList[0].originFileObj);
      }

      // Use a custom call here for safety if the standard one is JSON only.
      // But let's assume valid API structure based on our fixes.
      await reportsAPI.update(id, formData); 
      
      setEditModalVisible(false);
      fetchReport();
      fetchHistory(); // Reload history after update
      message.success(t('messages.updateSuccess'));
    } catch (error: any) {
      console.error('Failed to update report:', error);
      message.error(error.response?.data?.message || t('messages.updateFailed'));
    } finally {
      setUpdating(false);
    }
  };

  const handleRecalculateAI = async () => {
    if (!id) return;
    try {
      setRecalculating(true);
      await reportsAPI.recalculatePriority(id);
      await fetchReport(); // Reload report to show new scores
      message.success(t('messages.recalculateSuccess'));
    } catch (error: any) {
      console.error('Failed to recalculate AI:', error);
      message.error(error.response?.data?.message || t('messages.recalculateFailed'));
    } finally {
      setRecalculating(false);
    }
  };


  if (loading) {
     return <div style={{ display: 'flex', justifyContent: 'center', padding: 50 }}><Spin size="large" /></div>;
  }

  return (
    <div className={styles.reportDetail}>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
            <Button 
                icon={<ArrowLeftOutlined />} 
                onClick={() => navigate(-1)} 
                style={{ marginRight: 16 }}
            />
            <Title level={4} style={{ margin: 0 }}>
                {t('reports.detailTitle')}
            </Title>
        </div>
        <Space>
             {!report?.status && <Tag color="default">Loading...</Tag>}
             {/* Admin: always show. Agency: only if assigned_to matches their ID */}
             {report && (
               (hasRole(['admin']) || (hasRole(['agency']) && report.assigned_to === user?.id))
             ) && (
                 <Button 
                    type="primary" 
                    icon={<EditOutlined />} 
                    onClick={() => setEditModalVisible(true)}
                 >
                    {t('common.update')}
                 </Button>
             )}
             {/* Recalculate AI button - Admin and Agency */}
             {report && hasRole(['admin', 'agency']) && (
               <Button
                 icon={<ReloadOutlined />}
                 loading={recalculating}
                 onClick={handleRecalculateAI}
               >
                 {t('reports.recalculateAI')}
               </Button>
             )}
        </Space>
      </div>

      {report && (
         <Row gutter={[24, 24]}>
           <Col xs={24} lg={12}>
              <Card title={t('reports.info')} bordered={false}>
                 <Descriptions column={1} bordered size="small">
                    <Descriptions.Item label={t('common.code')}>{report.code}</Descriptions.Item>
                    <Descriptions.Item label={t('common.status')}>
                       <Tag color={
                           report.status === 'completed' ? 'green' : 
                           report.status === 'processing' ? 'blue' : 
                           report.status === 'checked' ? 'geekblue' :
                           report.status === 'rejected' ? 'red' : 'orange'
                       }>
                           {t(`reports.reportStatus.${report.status}`)}
                       </Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label={t('common.priority')}>
                         <Tag color={
                             report.priority_level === 'urgent' ? 'red' : 
                             report.priority_level === 'high' ? 'orange' : 
                             report.priority_level === 'medium' ? 'gold' : 'green'
                         }>
                             {report.priority_level?.toUpperCase()}
                         </Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label={t('reports.time')}>
                        {formatDateTime(report.reported_at)}
                    </Descriptions.Item>
                    <Descriptions.Item label={t('reports.locationText')}>
                        {`${report.latitude}, ${report.longitude}`}
                    </Descriptions.Item>
                    <Descriptions.Item label={t('reports.description')}>
                        {report.description}
                    </Descriptions.Item>
                    {(report as any).assignee_name && (
                      <Descriptions.Item label={t('common.assignee')}>
                        <Tag color="purple">{(report as any).assignee_name}</Tag>
                      </Descriptions.Item>
                    )}
                 </Descriptions>
              </Card>

              {/* Card AI Analysis */}
              {(report as any).priority_score !== undefined && (
                <Card 
                  title={`🤖 ${t('reports.aiAnalysis')}`} 
                  style={{ marginTop: 24, borderColor: '#1890ff' }}
                  headStyle={{ backgroundColor: '#e6f7ff', color: '#1890ff' }}
                >
                  <Descriptions column={2} size="small" bordered>
                    <Descriptions.Item label={t('reports.totalScore')} span={2}>
                      <Tag color="blue" style={{ fontSize: 16 }}>{(report as any).priority_score || 0}</Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label={t('reports.keywordScore')}>
                      <Tag color="orange">{(report as any).keyword_score || 0}</Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label={t('reports.nearbyScore')}>
                      <Tag color="purple">{(report as any).nearby_reports_score || 0}</Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label={t('reports.historyScore')}>
                      <Tag color="cyan">{(report as any).history_score || 0}</Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label={t('common.priority')}>
                      <Tag color={
                        report.priority_level === 'urgent' ? 'red' :
                        report.priority_level === 'high' ? 'orange' :
                        report.priority_level === 'medium' ? 'gold' : 'green'
                      }>
                        {t(`reports.priorityLevel.${report.priority_level}`)}
                      </Tag>
                    </Descriptions.Item>
                  </Descriptions>
                </Card>
              )}

              {/* Card hiển thị ảnh báo cáo gốc */}
              {report.image_url && (
                  <Card title={t('reports.reportImage')} style={{ marginTop: 24 }}>
                      <Image 
                        src={report.image_url.startsWith('http') ? report.image_url : `http://localhost:5000${report.image_url}`} 
                        alt="Report" 
                        style={{ maxHeight: 300, objectFit: 'cover', width: '100%' }} 
                      />
                  </Card>
              )}

              {/* Card Kết quả xử lý - chỉ hiện khi completed */}
              {report.status === 'completed' && (
                <Card 
                  title={`✅ ${t('reports.result')}`}
                  style={{ marginTop: 24, borderColor: '#52c41a' }}
                  headStyle={{ backgroundColor: '#f6ffed', color: '#52c41a' }}
                >
                  <Descriptions column={1} size="small" bordered>
                    <Descriptions.Item label={t('reports.completionTime')}>
                      {(report as any).completed_at ? formatDateTime((report as any).completed_at) : 'N/A'}
                    </Descriptions.Item>
                    {report.resolution_params && (() => {
                      try {
                        const params = typeof report.resolution_params === 'string' 
                          ? JSON.parse(report.resolution_params) 
                          : report.resolution_params;
                        return (
                          <>
                            <Descriptions.Item label={t('reports.phAfter')}>
                              <Tag color="blue">{params.ph || 'N/A'}</Tag>
                            </Descriptions.Item>
                            <Descriptions.Item label={t('reports.turbidityAfter')}>
                              <Tag color="cyan">{params.turbidity || 'N/A'}</Tag>
                            </Descriptions.Item>
                          </>
                        );
                      } catch { return null; }
                    })()}
                  </Descriptions>
                  
                  {report.proof_image_url && (
                    <div style={{ marginTop: 16 }}>
                      <Typography.Text strong>{t('reports.proofImage')}:</Typography.Text>
                      <Image 
                        src={report.proof_image_url.startsWith('http') ? report.proof_image_url : `http://localhost:5000${report.proof_image_url}`} 
                        alt="Proof" 
                        style={{ marginTop: 8, maxHeight: 300, objectFit: 'cover', width: '100%' }} 
                      />
                    </div>
                  )}
                </Card>
              )}
           </Col>
           
           <Col xs={24} lg={12}>
               <Card title={t('reports.mapLocation')} bodyStyle={{ padding: 0, height: 400 }}>
                   <MapContainer 
                        center={[report.latitude, report.longitude]} 
                        zoom={15} 
                        style={{ width: '100%', height: '100%' }}
                   >
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        <Marker position={[report.latitude, report.longitude]}>
                            <Popup>{report.code}</Popup>
                        </Marker>
                   </MapContainer>
               </Card>

               {/* Lịch sử xử lý */}
               {history.length > 0 && (
                 <Card title={`📋 ${t('reports.history')}`} style={{ marginTop: 24 }}>
                   <Timeline
                     items={history.map((item: any) => ({
                       color: item.new_status === 'completed' ? 'green' : 
                              item.new_status === 'rejected' ? 'red' : 'blue',
                       children: (
                         <div>
                           <Typography.Text strong>{item.changed_by_name || item.changed_by_username}</Typography.Text>
                           <br />
                           <Tag color="default">{item.old_status ? t(`reports.reportStatus.${item.old_status}`) : 'N/A'}</Tag>
                           <span> → </span>
                           <Tag color={item.new_status === 'completed' ? 'green' : 'blue'}>
                             {t(`reports.reportStatus.${item.new_status}`)}
                           </Tag>
                           <br />
                           <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                             {formatDateTime(item.changed_at)}
                           </Typography.Text>
                           {item.notes && (
                             <div style={{ marginTop: 4, fontStyle: 'italic' }}>{item.notes}</div>
                           )}
                         </div>
                       ),
                     }))}
                   />
                 </Card>
               )}
           </Col>
         </Row>
      )}

       <Modal
        title={t('reports.updateReport')}
        open={editModalVisible}
        onCancel={() => {
          form.resetFields();
          setEditModalVisible(false);
          setFileList([]);
        }}
        footer={null}
        width={600}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleUpdate}
          initialValues={{
            status: report?.status,
            processingNotes: report?.processing_notes || report?.notes,
            assignedTo: report?.assigned_to,
            resolutionParams: report?.resolution_params ? JSON.parse(report.resolution_params) : { ph: '', turbidity: '' }
          }}
        >
          <Form.Item
            name="status"
            label={t('common.status')}
            rules={[{ required: true }]}
          >
            <Select onChange={(val) => {
                 form.setFieldsValue({ status: val }); 
            }}>
              <Select.Option value="new">{t('reports.reportStatus.new')}</Select.Option>
              <Select.Option value="processing">{t('reports.reportStatus.processing')}</Select.Option>
              <Select.Option value="checked">{t('reports.reportStatus.checked')}</Select.Option>
              <Select.Option value="completed">{t('reports.reportStatus.completed')}</Select.Option>
              <Select.Option value="rejected">{t('reports.reportStatus.rejected')}</Select.Option>
            </Select>
          </Form.Item>

          {hasRole(['admin']) && (
              <Form.Item name="assignedTo" label={t('reports.assignTo')}>
                  <Select placeholder="Chọn cán bộ xử lý" allowClear>
                    {agencies.map((agency: any) => (
                      <Select.Option key={agency.id} value={agency.id}>
                        {agency.fullName || agency.username} ({agency.agencyName || 'Agency'})
                      </Select.Option>
                    ))}
                  </Select>
              </Form.Item>
          )}

          <Form.Item name="processingNotes" label={t('reports.resolutionNotes')}>
            <TextArea rows={4} placeholder="Ghi chú quá trình xử lý..." />
          </Form.Item>

          <Form.Item noStyle shouldUpdate={(prev, current) => prev.status !== current.status}>
            {({ getFieldValue }) => {
              return getFieldValue('status') === 'completed' ? (
                <div style={{ border: '1px dashed #d9d9d9', padding: 16, borderRadius: 4, marginBottom: 24, background: '#fafafa' }}>
                   <Typography.Text strong type="warning" style={{ display: 'block', marginBottom: 12 }}>
                       {t('reports.proofRequired')}
                   </Typography.Text>
                   
                   <Form.Item label={t('reports.proofImage')} required tooltip="Hình ảnh sau khi xử lý">
                        <input 
                            type="file" 
                            accept="image/*"
                            onChange={(e) => {
                                if (e.target.files && e.target.files.length > 0) {
                                    setFileList([{ originFileObj: e.target.files[0] }]);
                                }
                            }} 
                        />
                   </Form.Item>

                   <Row gutter={16}>
                       <Col span={12}>
                           <Form.Item 
                                name={['resolutionParams', 'ph']} 
                                label="Độ pH" 
                                rules={[{ required: true, message: 'Bắt buộc' }]}
                            >
                               <Input type="number" step="0.1" />
                           </Form.Item>
                       </Col>
                       <Col span={12}>
                           <Form.Item 
                                name={['resolutionParams', 'turbidity']} 
                                label="Độ đục (NTU)"
                                rules={[{ required: true, message: 'Bắt buộc' }]}
                            >
                               <Input type="number" step="0.1" />
                           </Form.Item>
                       </Col>
                   </Row>
                </div>
              ) : null;
            }}
          </Form.Item>

          <Form.Item>
            <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
              <Button onClick={() => setEditModalVisible(false)}>
                {t('common.cancel')}
              </Button>
              <Button type="primary" htmlType="submit" loading={updating}>
                {t('common.update')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ReportDetail;