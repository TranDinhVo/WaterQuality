import React from 'react';
import { Input, Select, DatePicker, Button, Space, Row, Col } from 'antd';
import { SearchOutlined, FilterOutlined, ReloadOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import styles from './SearchFilters.module.scss';

const { RangePicker } = DatePicker;

interface FilterConfig {
  key: string;
  label: string;
  type: 'select' | 'date-range' | 'search';
  options?: Array<{ label: string; value: string }>;
  placeholder?: string;
}

interface SearchFiltersProps {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  filters?: FilterConfig[];
  filterValues?: Record<string, any>;
  onFilterChange?: (key: string, value: any) => void;
  onClear?: () => void;
  onRefresh?: () => void;
}

const SearchFilters: React.FC<SearchFiltersProps> = ({
  searchValue,
  onSearchChange,
  filters = [],
  filterValues = {},
  onFilterChange,
  onClear,
  onRefresh,
}) => {
  const { t } = useTranslation();

  const renderFilter = (filter: FilterConfig) => {
    switch (filter.type) {
      case 'select':
        return (
          <Select
            placeholder={filter.placeholder || filter.label}
            value={filterValues[filter.key]}
            onChange={(value) => onFilterChange?.(filter.key, value)}
            options={filter.options}
            allowClear
            style={{ width: '100%' }}
          />
        );

      case 'date-range':
        return (
          <RangePicker
            placeholder={['Từ ngày', 'Đến ngày']}
            onChange={(dates) => onFilterChange?.(filter.key, dates)}
            style={{ width: '100%' }}
          />
        );

      case 'search':
        return (
          <Input
            placeholder={filter.placeholder || t('common.search')}
            prefix={<SearchOutlined />}
            value={searchValue}
            onChange={(e) => onSearchChange?.(e.target.value)}
            allowClear
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className={styles.searchFilters}>
      <Row gutter={[16, 16]}>
        {filters.map((filter) => (
          <Col 
            key={filter.key} 
            xs={24} 
            sm={12} 
            lg={filter.type === 'search' ? 8 : 6}
          >
            {renderFilter(filter)}
          </Col>
        ))}
        
        <Col xs={24} sm={24} lg="auto">
          <Space>
            {onRefresh && (
              <Button
                icon={<ReloadOutlined />}
                onClick={onRefresh}
                title={t('common.refresh')}
              />
            )}
            {onClear && (
              <Button
                icon={<FilterOutlined />}
                onClick={onClear}
                title={t('common.filter')}
              />
            )}
          </Space>
        </Col>
      </Row>
    </div>
  );
};

export default SearchFilters;