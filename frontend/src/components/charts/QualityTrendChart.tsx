import React from 'react';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';

interface QualityTrendData {
  date: string;
  safe: number;
  warning: number;
  danger: number;
}

interface QualityTrendChartProps {
  data: QualityTrendData[];
}

const QualityTrendChart: React.FC<QualityTrendChartProps> = ({ data }) => {
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
      },
    },
    legend: {
      data: ['An toàn', 'Cảnh báo', 'Nguy hiểm'],
      bottom: 0,
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: data.map(item => item.date),
    },
    yAxis: {
      type: 'value',
      name: 'Số lượng',
    },
    series: [
      {
        name: 'An toàn',
        type: 'line',
        smooth: true,
        data: data.map(item => item.safe),
        itemStyle: {
          color: '#52c41a',
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(82, 196, 26, 0.3)' },
              { offset: 1, color: 'rgba(82, 196, 26, 0.05)' },
            ],
          },
        },
      },
      {
        name: 'Cảnh báo',
        type: 'line',
        smooth: true,
        data: data.map(item => item.warning),
        itemStyle: {
          color: '#faad14',
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(250, 173, 20, 0.3)' },
              { offset: 1, color: 'rgba(250, 173, 20, 0.05)' },
            ],
          },
        },
      },
      {
        name: 'Nguy hiểm',
        type: 'line',
        smooth: true,
        data: data.map(item => item.danger),
        itemStyle: {
          color: '#ff4d4f',
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(255, 77, 79, 0.3)' },
              { offset: 1, color: 'rgba(255, 77, 79, 0.05)' },
            ],
          },
        },
      },
    ],
  };

  return (
    <ReactECharts
      option={option}
      style={{ height: '350px' }}
      opts={{ renderer: 'svg' }}
    />
  );
};

export default QualityTrendChart;