import React from 'react';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';

interface QualityPieChartProps {
  data: {
    safe: number;
    warning: number;
    danger: number;
  };
}

const QualityPieChart: React.FC<QualityPieChartProps> = ({ data }) => {
  const total = data.safe + data.warning + data.danger;

  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)',
    },
    legend: {
      orient: 'vertical',
      right: 10,
      top: 'center',
    },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['35%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2,
        },
        label: {
          show: false,
          position: 'center',
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 20,
            fontWeight: 'bold',
          },
        },
        labelLine: {
          show: false,
        },
        data: [
          {
            value: data.safe,
            name: 'An toàn',
            itemStyle: { color: '#52c41a' },
          },
          {
            value: data.warning,
            name: 'Cảnh báo',
            itemStyle: { color: '#faad14' },
          },
          {
            value: data.danger,
            name: 'Nguy hiểm',
            itemStyle: { color: '#ff4d4f' },
          },
        ],
      },
    ],
  };

  return (
    <div>
      <ReactECharts
        option={option}
        style={{ height: '300px' }}
        opts={{ renderer: 'svg' }}
      />
      <div style={{ textAlign: 'center', marginTop: '16px' }}>
        <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{total}</div>
        <div style={{ color: '#8c8c8c', fontSize: '14px' }}>
          Tổng số nguồn nước
        </div>
      </div>
    </div>
  );
};

export default QualityPieChart;