<script setup lang="ts">
import { computed } from 'vue';

import { Button, Drawer, Spin, Tag } from 'ant-design-vue';

interface Props {
  visible: boolean;
  loading: boolean;
  analysisData: any[];
  cellInfo: {
    bankId?: string;
    colId?: string;
    colName?: string;
    colValue?: string;
    dataDate?: string;
    reportId?: string;
    rowId?: string;
    rowName?: string;
  };
}

const props = defineProps<Props>();
const emit = defineEmits(['update:visible', 'close']);

const drawerVisible = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val),
});

const metricOrder = [
  '本期',
  '上期',
  '同期',
  '上年末',
  '环比',
  '同比',
  '比年初',
  '本期初始值',
  '上期初始值',
  '本期调整值',
  '上期调整值',
];

const metricDescriptions: Record<string, string> = {
  本期: '当前数据日期对应的单元格值',
  上期: '上一统计周期对应的单元格值',
  同期: '上年同期对应的单元格值',
  上年末: '上年末时点对应的单元格值',
  环比: '按 (本期 - 上期) / 上期 计算',
  同比: '按 (本期 - 同期) / 同期 计算',
  比年初: '按 (本期 - 上年末) / 上年末 计算',
  本期初始值: '当前期间初始化后的基础值',
  上期初始值: '上一期间初始化后的基础值',
  本期调整值: '本期值与本期初始值之间的差额',
  上期调整值: '上期值与上期初始值之间的差额',
};

const drawerTitle = computed(() => {
  return props.cellInfo.rowId && props.cellInfo.colId
    ? `数据分析 - ${props.cellInfo.rowId}#${props.cellInfo.colId}`
    : '数据分析';
});

const normalizedRows = computed(() => {
  if (!Array.isArray(props.analysisData)) {
    return [];
  }

  return [...props.analysisData]
    .map((item: any, index: number) => {
      const metricName = formatDisplayValue(item?.VALUE_NAME, `分析项${index + 1}`);
      const category = getMetricCategory(metricName);
      return {
        ...item,
        __key: [
          item?.REPORT_ID || props.cellInfo.reportId || '',
          item?.ROW_ID || props.cellInfo.rowId || '',
          item?.COL_ID || props.cellInfo.colId || '',
          metricName,
          index,
        ].join('__'),
        __metricName: metricName,
        __category: category,
        __description: metricDescriptions[metricName] || '分析项说明未定义',
      };
    })
    .sort((a, b) => {
      const indexA = metricOrder.indexOf(a.__metricName);
      const indexB = metricOrder.indexOf(b.__metricName);
      const orderA = indexA === -1 ? Number.MAX_SAFE_INTEGER : indexA;
      const orderB = indexB === -1 ? Number.MAX_SAFE_INTEGER : indexB;
      return orderA - orderB;
    });
});

const recordMap = computed(() => {
  const map = new Map<string, any>();
  normalizedRows.value.forEach((item) => {
    map.set(item.__metricName, item);
  });
  return map;
});

const metricSections = computed(() => {
  return [
    {
      key: 'timeline',
      title: '时点分析',
      items: ['本期', '上期', '同期', '上年末']
        .map((name) => recordMap.value.get(name))
        .filter(Boolean),
    },
    {
      key: 'ratio',
      title: '变动分析',
      items: ['环比', '同比', '比年初']
        .map((name) => recordMap.value.get(name))
        .filter(Boolean),
    },
    {
      key: 'adjustment',
      title: '初始值与调整',
      items: ['本期初始值', '上期初始值', '本期调整值', '上期调整值']
        .map((name) => recordMap.value.get(name))
        .filter(Boolean),
    },
  ].filter((section) => section.items.length > 0);
});

const currentCellName = computed(() => {
  const rowName = formatDisplayValue(props.cellInfo.rowName, '');
  const colName = formatDisplayValue(props.cellInfo.colName, '');
  return rowName && colName ? `${rowName}.${colName}` : rowName || colName || '-';
});

const reportName = computed(() => {
  return (
    normalizedRows.value[0]?.REPORT_NAME ||
    formatDisplayValue(props.cellInfo.reportId)
  );
});

const bankName = computed(() => {
  return normalizedRows.value[0]?.BANK_NAME || formatDisplayValue(props.cellInfo.bankId);
});

function handleClose() {
  drawerVisible.value = false;
  emit('close');
}

function formatDisplayValue(value: any, fallback = '-') {
  if (value === null || value === undefined || value === '') {
    return fallback;
  }
  return String(value);
}

function getMetricCategory(metricName: string) {
  if (['本期', '上期', '同期', '上年末'].includes(metricName)) {
    return '时点';
  }
  if (['环比', '同比', '比年初'].includes(metricName)) {
    return '变化率';
  }
  if (['本期初始值', '上期初始值'].includes(metricName)) {
    return '初始值';
  }
  if (['本期调整值', '上期调整值'].includes(metricName)) {
    return '调整值';
  }
  return '其他';
}

function getCategoryTagColor(category: string) {
  const map: Record<string, string> = {
    时点: 'blue',
    变化率: 'purple',
    初始值: 'gold',
    调整值: 'cyan',
    其他: 'default',
  };
  return map[category] || 'default';
}

function getValueColor(metricName: string) {
  if (['环比', '同比', '比年初'].includes(metricName)) {
    return 'text-purple-600 dark:text-purple-300';
  }
  if (metricName.includes('调整值')) {
    return 'text-cyan-600 dark:text-cyan-300';
  }
  if (metricName.includes('初始值')) {
    return 'text-amber-600 dark:text-amber-300';
  }
  return 'text-blue-600 dark:text-blue-300';
}
</script>

<template>
  <Drawer
    v-model:visible="drawerVisible"
    :title="drawerTitle"
    width="82%"
    @close="handleClose"
  >
    <Spin
      :spinning="loading"
      tip="正在加载数据分析..."
      wrapper-class-name="data-analysis-spin"
    >
      <div class="flex min-h-[320px] flex-col gap-5">
        <div
          class="rounded-2xl border border-sky-100 bg-sky-50 p-4 text-gray-800 dark:border-sky-500/20 dark:bg-[#1f2d3d] dark:text-gray-100"
        >
          <div class="grid grid-cols-2 gap-4 text-sm lg:grid-cols-4">
            <div class="flex flex-col">
              <span class="text-xs text-gray-500 dark:text-gray-400">当前报表</span>
              <span class="font-bold">{{ reportName }}</span>
            </div>
            <div class="flex flex-col">
              <span class="text-xs text-gray-500 dark:text-gray-400">单元格位置</span>
              <span class="font-bold">
                {{ cellInfo.rowId }}#{{ cellInfo.colId }}
              </span>
            </div>
            <div class="flex flex-col">
              <span class="text-xs text-gray-500 dark:text-gray-400">当前指标</span>
              <span class="truncate font-bold" :title="currentCellName">
                {{ currentCellName }}
              </span>
            </div>
            <div class="flex flex-col">
              <span class="text-xs text-gray-500 dark:text-gray-400">机构 / 日期</span>
              <span class="font-bold">
                {{ bankName }} / {{ formatDisplayValue(cellInfo.dataDate) }}
              </span>
            </div>
          </div>
        </div>

        <div
          v-if="metricSections.length > 0"
          class="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-[#141414]"
        >
          <div class="text-sm font-medium text-gray-700 dark:text-gray-200">
            分析概览
          </div>
          <div
            v-for="section in metricSections"
            :key="section.key"
            class="flex flex-col gap-3"
          >
            <div class="text-xs font-medium uppercase tracking-wide text-gray-400">
              {{ section.title }}
            </div>
            <div class="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              <div
                v-for="item in section.items"
                :key="item.__key"
                class="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-[#1c1c1c]"
              >
                <div class="mb-2 flex items-center justify-between gap-2">
                  <span class="text-sm font-medium text-gray-600 dark:text-gray-300">
                    {{ item.__metricName }}
                  </span>
                  <Tag :color="getCategoryTagColor(item.__category)">
                    {{ item.__category }}
                  </Tag>
                </div>
                <div
                  class="font-mono text-2xl font-bold"
                  :class="getValueColor(item.__metricName)"
                >
                  {{ formatDisplayValue(item.COL_VALUE, '0') }}
                </div>
                <div class="mt-2 text-xs leading-5 text-gray-500 dark:text-gray-400">
                  {{ item.__description }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-auto flex justify-end border-t pt-4">
          <Button @click="handleClose">关闭</Button>
        </div>
      </div>
    </Spin>
  </Drawer>
</template>
