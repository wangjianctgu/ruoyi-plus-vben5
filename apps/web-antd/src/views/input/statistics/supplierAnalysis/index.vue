<script setup lang="ts">
import type { EchartsUIType } from '@vben/plugins/echarts';

import { nextTick, onMounted, ref } from 'vue';

import { Page } from '@vben/common-ui';
import { EchartsUI, useEcharts } from '@vben/plugins/echarts';

import {
  getAmountAnalysis,
  getRegionAnalysis,
  getSupplierAnalysis,
  // getTaxRateAnalysis,
} from '#/api/input/statistics';
import type {
  AmountAnalysis,
  RegionAnalysis,
  SupplierAnalysis,
  // TaxRateAnalysis,
} from '#/api/input/statistics/model';

const supplierChartRef = ref<EchartsUIType>();
const amountChartRef = ref<EchartsUIType>();
const regionChartRef = ref<EchartsUIType>();

const { renderEcharts: renderSupplierChart } = useEcharts(supplierChartRef);
const { renderEcharts: renderAmountChart } = useEcharts(amountChartRef);
const { renderEcharts: renderRegionChart } = useEcharts(regionChartRef);

const loading = ref(false);
const supplierData = ref<SupplierAnalysis[]>([]);
const amountData = ref<AmountAnalysis[]>([]);
const regionData = ref<RegionAnalysis[]>([]);

onMounted(async () => {
  await nextTick();
  loadData();
});

async function loadData() {
  loading.value = true;
  try {
    const [supplierRes, amountRes, regionRes] = await Promise.all([
      getSupplierAnalysis(),
      getAmountAnalysis(),
      getRegionAnalysis(),
    ]);

    supplierData.value = supplierRes || [];
    amountData.value = amountRes || [];
    regionData.value = regionRes || [];

    await nextTick();
    renderSupplierChartOption();
    renderAmountChartOption();
    renderRegionChartOption();
  } catch (error) {
    console.error('加载供应商分析数据失败:', error);
  } finally {
    loading.value = false;
  }
}

function renderSupplierChartOption() {
  if (!supplierData.value || supplierData.value.length === 0) {
    renderSupplierChart({
      title: {
        left: 'center',
        subtext: '请先导入发票数据',
        text: '暂无数据',
      },
    });
    return;
  }

  const names = supplierData.value.map((item) => item.xsfmc || item.xsfnsrsbh);
  const totalSeData = supplierData.value.map((item) => item.totalSe || 0);

  const option = {
    backgroundColor: 'transparent',
    grid: {
      bottom: 80,
      containLabel: true,
      left: 50,
      right: 50,
      top: 60,
    },
    series: [
      {
        data: totalSeData,
        itemStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              {
                offset: 0,
                color: '#409eff',
              },
              {
                offset: 1,
                color: '#66b1ff',
              },
            ],
          },
          borderRadius: [4, 4, 0, 0],
        },
        label: {
          formatter: '{c}',
          position: 'top',
          show: true,
        },
        name: '税额',
        type: 'bar',
      },
    ],
    title: {
      left: 'center',
      subtext: 'TOP20供应商',
      text: '供应商税额分析',
    },
    tooltip: {
      formatter: '{b}: {c}元 ({@1}%)',
      trigger: 'axis',
    },
    xAxis: {
      axisLabel: {
        interval: 0,
        rotate: 45,
      },
      data: names,
      type: 'category',
    },
    yAxis: {
      axisLabel: {
        formatter: '{value}',
      },
      name: '税额（元）',
      type: 'value',
    },
  };
  renderSupplierChart(option);
}

function renderAmountChartOption() {
  if (!amountData.value || amountData.value.length === 0) {
    renderAmountChart({
      title: {
        left: 'center',
        subtext: '请先导入发票数据',
        text: '暂无数据',
      },
    });
    return;
  }

  const data = amountData.value.map((item) => ({
    name: item.categoryName || '未知',
    value: item.totalJe || 0,
  }));

  const option = {
    backgroundColor: 'transparent',
    legend: {
      bottom: 10,
      left: 'center',
      orient: 'horizontal',
    },
    series: [
      {
        avoidLabelOverlap: true,
        data,
        emphasis: {
          label: {
            fontSize: 16,
            fontWeight: 'bold',
            show: true,
          },
        },
        itemStyle: {
          borderRadius: 10,
        },
        label: {
          formatter: '{b}: {c}元 ({d}%)',
          show: true,
        },
        labelLine: {
          show: true,
        },
        name: '金额',
        radius: ['40%', '70%'],
        type: 'pie',
      },
    ],
    title: {
      left: 'center',
      subtext: 'TOP15供应商',
      text: '供应商金额分布',
    },
    tooltip: {
      formatter: '{a} <br/>{b}: {c}元 ({d}%)',
      trigger: 'item',
    },
  };
  renderAmountChart(option);
}

function renderRegionChartOption() {
  if (!regionData.value || regionData.value.length === 0) {
    renderRegionChart({
      title: {
        left: 'center',
        subtext: '请先导入发票数据',
        text: '暂无数据',
      },
    });
    return;
  }

  const regions = regionData.value.map((item) => item.region || '未知');
  const totalSeData = regionData.value.map((item) => item.totalSe || 0);

  const option = {
    backgroundColor: 'transparent',
    grid: {
      bottom: 60,
      containLabel: true,
      left: 50,
      right: 50,
      top: 60,
    },
    series: [
      {
        data: totalSeData,
        itemStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              {
                offset: 0,
                color: '#67c23a',
              },
              {
                offset: 1,
                color: '#95d475',
              },
            ],
          },
          borderRadius: [4, 4, 0, 0],
        },
        label: {
          formatter: '{c}',
          position: 'top',
          show: true,
        },
        name: '税额',
        type: 'bar',
      },
    ],
    title: {
      left: 'center',
      subtext: 'TOP15地区',
      text: '地区税额分析',
    },
    tooltip: {
      formatter: '{b}: {c}元 ({@1}%)',
      trigger: 'axis',
    },
    xAxis: {
      axisLabel: {
        interval: 0,
        rotate: 30,
      },
      data: regions,
      type: 'category',
    },
    yAxis: {
      axisLabel: {
        formatter: '{value}',
      },
      name: '税额（元）',
      type: 'value',
    },
  };
  renderRegionChart(option);
}
</script>

<template>
  <Page auto-content-height>
    <div class="space-y-4 p-4">
      <!-- 供应商分析 -->
      <div v-loading="loading" class="bg-white rounded-lg p-6">
        <EchartsUI ref="supplierChartRef" height="500px" width="100%" />
      </div>

      <!-- 金额分析（供应商）和地区分析 -->
      <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <!-- 供应商金额分布扇形图 -->
        <div v-loading="loading" class="bg-white rounded-lg p-6">
          <EchartsUI ref="amountChartRef" height="400px" width="100%" />
        </div>

        <!-- 地区分析 -->
        <div v-loading="loading" class="bg-white rounded-lg p-6">
          <EchartsUI ref="regionChartRef" height="400px" width="100%" />
        </div>
      </div>
    </div>
  </Page>
</template>