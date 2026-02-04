import React, { useState, useEffect } from 'react';
import { Card, Button, Select, Drawer, Descriptions, Tag } from 'antd';
import { ArrowLeftOutlined, FilterOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { waterSourcesAPI } from '@/api/waterSources.api';
import { useTranslation } from 'react-i18next';
import type { WaterSource } from '@/types/api.types';
import 'leaflet/dist/leaflet.css';
import styles from './SourceMap.module.scss';

// Fix Leaflet default marker icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom colored markers
const createColoredMarker = (color: string) => {
  return new L.Icon({
    iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  });
};

const greenMarker = createColoredMarker('green');
const orangeMarker = createColoredMarker('orange');
const redMarker = createColoredMarker('red');
const greyMarker = createColoredMarker('grey');

const SourceMap: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [sources, setSources] = useState<WaterSource[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterType, setFilterType] = useState<string>();
  const [selectedSource, setSelectedSource] = useState<WaterSource | null>(null);
  const [drawerVisible, setDrawerVisible] = useState(false);

  useEffect(() => {
    fetchSources();
  }, [filterType]);

  const fetchSources = async () => {
    try {
      setLoading(true);
      const response = await waterSourcesAPI.getAll({ type: filterType }) as any;
      
      let items: WaterSource[] = [];
      // Check for nested structure: { data: { items: [], pagination: {} } }
      if (Array.isArray(response?.data?.items)) {
        items = response.data.items;
      } 
      // Check for direct structure: { items: [], pagination: {} }
      else if (Array.isArray(response?.items)) {
        items = response.items;
      }
      // Check for simple array in data
      else if (Array.isArray(response?.data)) {
        items = response.data;
      }
      
      setSources(items || []);
    } catch (error) {
      console.error('Failed to fetch sources:', error);
      setSources([]);
    } finally {
      setLoading(false);
    }
  };

  const getMarkerIcon = (rating: string) => {
    switch (rating) {
      case 'safe':
        return greenMarker;
      case 'warning':
        return orangeMarker;
      case 'danger':
        return redMarker;
      default:
        return greyMarker;
    }
  };

  const handleMarkerClick = (source: WaterSource) => {
    setSelectedSource(source);
    setDrawerVisible(true);
  };

  // Calculate center of all sources
  const center: [number, number] = sources.length > 0
    ? [
        sources.reduce((sum, s) => sum + s.latitude, 0) / sources.length,
        sources.reduce((sum, s) => sum + s.longitude, 0) / sources.length,
      ]
    : [10.762622, 106.660172]; // Default: Ho Chi Minh City

  return (
    <div className={styles.sourceMap}>
      <div className={styles.pageHeader}>
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate('/water-sources')}
        >
          {t('common.back')}
        </Button>
        <Select
          placeholder={t('waterSources.sourceType')}
          style={{ width: 200 }}
          value={filterType}
          onChange={setFilterType}
          allowClear
        >
          <Select.Option value="river">Sông</Select.Option>
          <Select.Option value="lake">Hồ</Select.Option>
          <Select.Option value="well">Giếng</Select.Option>
          <Select.Option value="reservoir">Hồ chứa</Select.Option>
          <Select.Option value="groundwater">Nước ngầm</Select.Option>
        </Select>
      </div>

      <Card className={styles.mapCard} loading={loading}>
        <MapContainer
          center={center}
          zoom={12}
          style={{ height: '600px', width: '100%' }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />
          {sources.map((source) => (
            <Marker
              key={source.id}
              position={[source.latitude, source.longitude]}
              icon={getMarkerIcon(source.latest_quality_rating || '')}
              eventHandlers={{
                click: () => handleMarkerClick(source),
              }}
            >
              <Popup>
                <div className={styles.markerPopup}>
                  <h4>{source.name}</h4>
                  <p>{source.code}</p>
                  <Tag color={
                    source.latest_quality_rating === 'safe' ? 'green' :
                    source.latest_quality_rating === 'warning' ? 'orange' : 'red'
                  }>
                    {source.latest_quality_rating || 'N/A'}
                  </Tag>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        <div className={styles.mapLegend}>
          <div className={styles.legendItem}>
            <img src="https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png" alt="Safe" />
            <span>{t('waterQuality.rating.safe')}</span>
          </div>
          <div className={styles.legendItem}>
            <img src="https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-orange.png" alt="Warning" />
            <span>{t('waterQuality.rating.warning')}</span>
          </div>
          <div className={styles.legendItem}>
            <img src="https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png" alt="Danger" />
            <span>{t('waterQuality.rating.danger')}</span>
          </div>
          <div className={styles.legendItem}>
            <img src="https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-grey.png" alt="Unknown" />
            <span>{t('common.noData')}</span>
          </div>
        </div>
      </Card>

      {/* Source Detail Drawer */}
      <Drawer
        title={selectedSource?.name}
        placement="right"
        width={400}
        open={drawerVisible}
        onClose={() => setDrawerVisible(false)}
      >
        {selectedSource && (
          <>
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label={t('waterSources.sourceCode')}>
                {selectedSource.code}
              </Descriptions.Item>
              <Descriptions.Item label={t('waterSources.sourceType')}>
                {selectedSource.type}
              </Descriptions.Item>
              <Descriptions.Item label={t('common.location')}>
                {`${selectedSource.district}, ${selectedSource.province}`}
              </Descriptions.Item>
              <Descriptions.Item label={t('waterSources.latestQuality')}>
                <Tag color={
                  selectedSource.latest_quality_rating === 'safe' ? 'green' :
                  selectedSource.latest_quality_rating === 'warning' ? 'orange' : 'red'
                }>
                  {selectedSource.latest_quality_rating || 'N/A'}
                </Tag>
              </Descriptions.Item>
            </Descriptions>
            <Button
              type="primary"
              block
              style={{ marginTop: 16 }}
              onClick={() => navigate(`/water-sources/${selectedSource.id}`)}
            >
              {t('common.view')} {t('common.details')}
            </Button>
          </>
        )}
      </Drawer>
    </div>
  );
};

export default SourceMap;