import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Descriptions,
  Tag,
  Button,
  Space,
  Spin,
  Row,
  Col,
  Typography,
  Timeline,
  Modal,
} from 'antd';
import {
  ArrowLeftOutlined,
  EnvironmentOutlined,
  CalendarOutlined,
  ExperimentOutlined,
  EditOutlined,
  BellOutlined,
  BellFilled,
} from '@ant-design/icons';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { waterSourcesAPI } from '@/api/waterSources.api';
import { subscriptionsAPI } from '@/api/subscriptions.api';
import { formatDateTime } from '@/utils/formatters';
import { useTranslation } from 'react-i18next';
import type { WaterSource } from '@/types/api.types';
import SourceForm from '../SourceForm/SourceForm';
import 'leaflet/dist/leaflet.css';
import styles from './SourceDetail.module.scss';

const { Title } = Typography;

import { useAppSelector } from '@/store/hooks';

const SourceDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useAppSelector((state) => state.auth);

  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState<WaterSource | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subLoading, setSubLoading] = useState(false);
  const isCreateMode = id === 'new';
  const canManage = user?.role === 'admin' || user?.role === 'agency';

  useEffect(() => {
    if (id && !isCreateMode) {
      fetchSource();
    } else if (isCreateMode) {
      setLoading(false);
    }
  }, [id]);

  const fetchSource = async () => {
    if (!id || isCreateMode) return;
    
    try {
      setLoading(true);
      const [sourceRes, subsRes] = await Promise.all([
        waterSourcesAPI.getById(id),
        subscriptionsAPI.getMySubscriptions()
      ]);
      
      setSource(sourceRes.data);
      
      // Check if subscribed
      const subscribed = subsRes.data.some((sub: any) => sub.water_source_id === id);
      setIsSubscribed(subscribed);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSubscription = async () => {
    if (!id) return;
    
    try {
      setSubLoading(true);
      if (isSubscribed) {
        await subscriptionsAPI.unsubscribe(id);
        setIsSubscribed(false);
        // message.success(t('waterSources.unsubscribeSuccess'));
      } else {
        await subscriptionsAPI.subscribe(id);
        setIsSubscribed(true);
        // message.success(t('waterSources.subscribeSuccess'));
      }
    } catch (error) {
      console.error('Failed to toggle subscription:', error);
      // message.error(t('common.error'));
    } finally {
      setSubLoading(false);
    }
  };

  // Check create mode first, before loading state
  if (isCreateMode) {
    return (
      <div className={styles.sourceDetail}>
        <div className={styles.pageHeader}>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/water-sources')}
          >
            {t('common.back')}
          </Button>
          <Title level={2}>{t('waterSources.createSource')}</Title>
        </div>
        <SourceForm onSuccess={() => navigate('/water-sources')} />
      </div>
    );
  }

  if (loading) {
    return (
      <div className={styles.sourceDetailLoading}>
        <Spin size="large" />
      </div>
    );
  }

  if (!source && !isCreateMode) {
    return <div>{t('common.noData')}</div>;
  }

  const getQualityColor = (rating: string) => {
    const colors: Record<string, string> = {
      safe: 'green',
      warning: 'orange',
      danger: 'red',
    };
    return colors[rating];
  };

  return (
    <div className={styles.sourceDetail}>
      <div className={styles.pageHeader}>
        <div className={styles.headerLeft}>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/water-sources')}
          >
            {t('common.back')}
          </Button>
          <Title level={2}>{source?.name}</Title>
        </div>
        <Space>
          {!isCreateMode && (
            <Button
              type={isSubscribed ? 'default' : 'primary'}
              icon={isSubscribed ? <BellFilled /> : <BellOutlined />}
              loading={subLoading}
              onClick={handleToggleSubscription}
              danger={isSubscribed}
            >
              {isSubscribed ? t('waterSources.unsubscribe') : t('waterSources.subscribe')}
            </Button>
          )}
          {canManage && (
            <Button
              type="primary"
              icon={<EditOutlined />}
              onClick={() => setIsEditModalOpen(true)}
            >
              {t('common.edit')}
            </Button>
          )}
        </Space>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card title={`${t('waterSources.sourceName')}: ${source?.name}`} className={styles.infoCard}>
            <Descriptions column={1} bordered>
              <Descriptions.Item label={t('waterSources.sourceCode')}>
                {source?.id}
              </Descriptions.Item>
              
              <Descriptions.Item label={t('waterSources.sourceType')}>
                {source?.type}
              </Descriptions.Item>
              
              <Descriptions.Item label={t('common.location')}>
                <Space direction="vertical">
                  <span>
                    <EnvironmentOutlined /> {source?.address || t('common.noData')}
                  </span>
                  <span>
                    {`${source?.ward ? source.ward + ', ' : ''}${source?.district}, ${source?.province}`}
                  </span>
                  <span className={styles.coordinates}>
                    {t('waterSources.coordinates')}: {source?.latitude}, {source?.longitude}
                  </span>
                </Space>
              </Descriptions.Item>
              
              <Descriptions.Item label={t('waterSources.latestQuality')}>
                {source?.latest_quality_rating ? (
                  <Tag color={getQualityColor(source?.latest_quality_rating)}>
                    {source?.latest_quality_rating}
                  </Tag>
                ) : (
                  t('common.noData')
                )}
              </Descriptions.Item>
              
              <Descriptions.Item label={t('common.createdAt')}>
                <Space>
                  <CalendarOutlined />
                  {formatDateTime((source as any).created_at)}
                </Space>
              </Descriptions.Item>

              {source?.description && (
                <Descriptions.Item label={t('reports.description')}>
                  {source.description}
                </Descriptions.Item>
              )}
            </Descriptions>
          </Card>

          <Card title={t('common.location')} className={styles.mapCard}>
            <MapContainer
              center={[(source as any).latitude, (source as any).longitude]}
              zoom={15}
              style={{ height: '400px', width: '100%' }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              />
              <Marker position={[(source as any).latitude, (source as any).longitude]}>
                <Popup>{(source as any).name}</Popup>
              </Marker>
            </MapContainer>
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card title={t('waterQuality.title')} className={styles.qualityCard}>
            
            {source?.latestQuality ? (
              <>
                <Descriptions column={1} size="small">
                  <Descriptions.Item label="pH">
                    {source.latestQuality.ph || '-'}
                  </Descriptions.Item>
                  <Descriptions.Item label={t('waterQuality.turbidity')}>
                    {source.latestQuality.turbidity || '-'} NTU
                  </Descriptions.Item>
                  <Descriptions.Item label="COD">
                    {source.latestQuality.cod || '-'} mg/L
                  </Descriptions.Item>
                  <Descriptions.Item label="BOD">
                    {source.latestQuality.bod || '-'} mg/L
                  </Descriptions.Item>
                </Descriptions>
                <Button
                  type="link"
                  block
                  icon={<ExperimentOutlined />}
                  onClick={() => navigate(`/water-quality?source=${source.id}`)}
                >
                  {t('common.viewAll')}
                </Button>
              </>
            ) : (
              <p>{t('common.noData')}</p>
            )}
          </Card>

          <Card title={t('dashboard.recentReports')} className={styles.reportsCard}>
            {source?.recentReports && source.recentReports.length > 0 ? (
              <Timeline
                items={source.recentReports.map((report: any) => ({
                  color: report.priority_level === 'urgent' ? 'red' : 'blue',
                  children: (
                    <div>
                      <p>{report.description}</p>
                      <span className={styles.reportTime}>
                        {formatDateTime(report.created_at)}
                      </span>
                    </div>
                  ),
                }))}
              />
            ) : (
              <p>{t('common.noData')}</p>
            )}
          </Card>
        </Col>
      </Row>

      <Modal
        title={t('common.edit') + ' ' + source?.name}
        open={isEditModalOpen}
        onCancel={() => setIsEditModalOpen(false)}
        footer={null}
        width={800}
        destroyOnClose
      >
        <SourceForm
          initialData={source}
          onSuccess={() => {
            setIsEditModalOpen(false);
            fetchSource();
          }}
        />
      </Modal>
    </div>
  );
};

export default SourceDetail;