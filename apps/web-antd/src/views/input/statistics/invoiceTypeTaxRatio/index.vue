<script setup lang="ts">
import type { EchartsUIType } from '@vben/plugins/echarts';

import { nextTick, onMounted, ref } from 'vue';

import { Page } from '@vben/common-ui';
import { EchartsUI, useEcharts } from '@vben/plugins/echarts';

import { getInvoiceTypeTaxRatio } from '#/api/input/statistics';
import type { InvoiceTypeTaxRatio } from '#/api/input/statistics/model';

const chartRef = ref<EchartsUIType>();
const { renderEcharts } = useEcharts(chartRef);
const loading = ref(false);
const data = ref<{ name: string; value: number }[]>([]);

onMounted(async () => {
  await nextTick();
  loadData();
});

async function loadData() {
  loading.value = true;
  try {
    const result = await getInvoiceTypeTaxRatio();
    data.value = (result || []).map((item) => ({
      name: item.fplxName || item.fplx,
      value: item.totalSe || 0,
    }));
    await nextTick();
    renderChart();
  } catch (error) {
    console.error('加载发票类型税额比数据失败:', error);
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
        avoidLabelOverlap: true,
        data: data.value,
        emphasis: {
          label: {
            fontSize: 20,
            fontWeight: 'bold',
            show: true,
          },
        },
        itemStyle: {
          borderRadius: 10,
        },
        label: {
          formatter: '{b}: {c} ({d}%)',
          show: false,
        },
        labelLine: {
          show: false,
        },
        name: '税额',
        radius: ['40%', '70%'],
        type: 'pie',
      },
    ],
    title: {
      left: 'center',
      subtext: '按发票类型统计',
      text: '发票类型税额比',
    },
    tooltip: {
      formatter: '{a} <br/>{b}: {c}元 ({d}%)',
      trigger: 'item',
    },
  };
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