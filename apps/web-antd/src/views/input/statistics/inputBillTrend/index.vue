<script setup lang="ts">
import type { EchartsUIType } from '@vben/plugins/echarts';
import type { EChartsOption } from 'echarts';

import { nextTick, onMounted, ref } from 'vue';

import { Page } from '@vben/common-ui';
import { EchartsUI, useEcharts } from '@vben/plugins/echarts';

import { getInputBillTrend } from '#/api/input/statistics';
import type { InputBillTrend } from '#/api/input/statistics/model';

const chartRef = ref<EchartsUIType>();
const { renderEcharts } = useEcharts(chartRef);
const loading = ref(false);
const data = ref<InputBillTrend[]>([]);

onMounted(async () => {
  await nextTick();
  loadData();
});

async function loadData() {
  loading.value = true;
  try {
    const result = await getInputBillTrend();
    data.value = result || [];
    await nextTick();
    renderChart();
  } catch (error) {
    console.error('加载进项税额走势数据失败:', error);
    data.value = [];
  } finally {
    loading.value = false;
  }
}

function renderChart() {
  // 如果没有数据，显示空状态提示
  if (!data.value || data.value.length === 0) {
    renderEcharts({
      title: {
        left: 'center',
        subtext: '请先导入发票数据',
        text: '暂无数据',
      },
    });
    return;
  }

  const dates = data.value.map((item) => item.disDataDate);
  const totalSeData = data.value.map((item) => item.totalSe || 0);
  const billCountData = data.value.map((item) => item.billCount || 0);

  const option = {
    backgroundColor: 'transparent',
    legend: {
      bottom: 10,
      left: 'center',
      orient: 'horizontal',
      textStyle: {
        color: '#666',
      },
    },
    series: [
      {
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              {
                offset: 0,
                color: 'rgba(24, 144, 255, 0.3)',
              },
              {
                offset: 1,
                color: 'rgba(24, 144, 255, 0.05)',
              },
            ],
          },
        },
        data: totalSeData,
        itemStyle: {
          color: '#1890ff',
        },
        lineStyle: {
          width: 3,
        },
        name: '税额',
        smooth: true,
        type: 'line',
      },
      {
        data: billCountData,
        itemStyle: {
          color: '#52c41a',
        },
        lineStyle: {
          width: 3,
        },
        name: '发票数量',
        smooth: true,
        type: 'line',
        yAxisIndex: 1,
      },
    ],
    title: {
      left: 'center',
      subtext: '按日期统计',
      text: '进项税额走势',
    },
    tooltip: {
      axisPointer: {
        type: 'cross',
      },
      trigger: 'axis',
    },
    xAxis: {
      axisLabel: {
        color: '#666',
      },
      axisLine: {
        lineStyle: {
          color: '#ddd',
        },
      },
      data: dates,
      type: 'category',
    },
    yAxis: [
      {
        axisLabel: {
          color: '#666',
          formatter: '{value} 元',
        },
        axisLine: {
          lineStyle: {
            color: '#ddd',
          },
        },
        name: '税额（元）',
        nameTextStyle: {
          color: '#666',
        },
        splitLine: {
          lineStyle: {
            color: '#f0f0f0',
          },
        },
        type: 'value',
      },
      {
        axisLabel: {
          color: '#666',
        },
        axisLine: {
          lineStyle: {
            color: '#ddd',
          },
        },
        name: '发票数量',
        nameTextStyle: {
          color: '#666',
        },
        splitLine: {
          show: false,
        },
        type: 'value',
      },
    ],
  } as EChartsOption;
  renderEcharts(option);
}
</script>

<template>
  <Page auto-content-height>
    <div class="p-4">
      <div v-loading="loading" class="bg-white rounded-lg p-6">
        <EchartsUI ref="chartRef" height="600px" width="100%" />
      </div>
    </div>
  </Page>
</template>
