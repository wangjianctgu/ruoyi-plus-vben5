<script setup lang="ts">
import { computed } from 'vue';

import { Button, Drawer, Empty, Table, Tag } from 'ant-design-vue';

interface Props {
  visible: boolean;
  loading: boolean;
  relations: any[];
  cellInfo: {
    colId?: string;
    colName?: string;
    colValue?: string;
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

const normalizedRelations = computed(() => {
  if (!Array.isArray(props.relations)) {
    return [];
  }
  return props.relations.map((item: any, index: number) => ({
    ...item,
    __direction: Number(item?.FX ?? 0) === 0 ? 'forward' : 'reverse',
    __key: getRowKey(item, index),
  }));
});

const displayTotal = computed(() => normalizedRelations.value.length);
const currentReportId = computed(
  () => normalizedRelations.value[0]?.REPORT_ID || '-',
);
const forwardTotal = computed(
  () =>
    normalizedRelations.value.filter((item) => item.__direction === 'forward')
      .length,
);
const reverseTotal = computed(
  () =>
    normalizedRelations.value.filter((item) => item.__direction === 'reverse')
      .length,
);
const currentCellName = computed(() => {
  const rowName = formatDisplayValue(props.cellInfo.rowName, '');
  const colName = formatDisplayValue(props.cellInfo.colName, '');
  return rowName && colName ? `${rowName}.${colName}` : rowName || colName || '-';
});

const columns = [
  { title: '关系方向', key: 'direction', width: 180 },
  { title: '关联对象', key: 'relatedTarget', width: 360 },
  { title: '关系类型', key: 'relationType', width: 180 },
  { title: '公式说明', dataIndex: 'DESC', key: 'desc', width: 420 },
];

function handleClose() {
  drawerVisible.value = false;
  emit('close');
}

function getRowKey(record: any, index?: number) {
  return [
    record?.REPORT_ID || '',
    record?.CELL_ID || '',
    record?.REPORT_REL || '',
    record?.CELL_REL || '',
    record?.CALC_TYPE || '',
    record?.GROUP_ID || '',
    record?.FX || '',
    index ?? 0,
  ].join('__');
}

function getDisplayRowKey(record: any) {
  return record.__key;
}

function formatDisplayValue(value: any, fallback = '-') {
  if (value === null || value === undefined || value === '') {
    return fallback;
  }
  return String(value);
}

function getDirectionLabel(record: any) {
  return record?.__direction === 'forward'
    ? '当前指标引用其他指标'
    : '当前指标被其他指标引用';
}

function getDirectionHint(record: any) {
  return record?.__direction === 'forward'
    ? '当前单元格公式直接使用了该关联指标'
    : '该关联指标或其公式依赖当前单元格';
}

function getDirectionColor(record: any) {
  return record?.__direction === 'forward' ? 'blue' : 'orange';
}

function getCalcTypeColor(type: string) {
  const map: Record<string, string> = {
    计算: 'blue',
    校验: 'gold',
    预警: 'red',
  };
  return map[type] || 'default';
}

function getDescLabel(record: any) {
  return record?.__direction === 'forward' ? '当前指标公式说明' : '关联指标公式说明';
}

function getDescText(record: any) {
  if (record?.DESC) {
    return String(record.DESC).trim();
  }
  return record?.__direction === 'forward'
    ? '当前指标未返回公式说明'
    : '关联指标未返回公式说明';
}

function isCrossReport(record: any) {
  return formatDisplayValue(record?.REPORT_REL, '') !== currentReportId.value;
}
</script>

<template>
  <Drawer
    v-model:visible="drawerVisible"
    title="指标关系"
    width="82%"
    @close="handleClose"
  >
    <div class="flex h-full flex-col gap-4">
      <div
        class="rounded-2xl border border-sky-100 bg-sky-50 p-4 text-gray-800 dark:border-sky-500/20 dark:bg-[#1f2d3d] dark:text-gray-100"
      >
        <div class="grid grid-cols-2 gap-4 text-sm lg:grid-cols-4">
          <div class="flex flex-col">
            <span class="text-xs text-gray-500 dark:text-gray-400">当前报表</span>
            <span class="font-bold">{{ currentReportId }}</span>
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
            <span class="text-xs text-gray-500 dark:text-gray-400">关系统计</span>
            <span class="font-bold">
              引用 {{ forwardTotal }} / 被引用 {{ reverseTotal }}
            </span>
          </div>
        </div>
      </div>

      <div class="flex items-center justify-between gap-4">
        <div class="text-sm font-medium text-gray-700 dark:text-gray-200">
          关联明细
        </div>
        <div class="flex flex-wrap gap-2">
          <Tag color="blue">当前指标引用 {{ forwardTotal }} 条</Tag>
          <Tag color="orange">引用当前指标 {{ reverseTotal }} 条</Tag>
          <Tag color="geekblue">共 {{ displayTotal }} 条</Tag>
        </div>
      </div>

      <div
        class="relation-table-wrapper flex-1 overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700"
      >
        <Table
          :columns="columns"
          :data-source="normalizedRelations"
          :loading="loading"
          :pagination="false"
          :row-key="getDisplayRowKey"
          bordered
          size="middle"
          :scroll="{ y: 'calc(100vh - 360px)', x: 1260 }"
        >
          <template #emptyText>
            <Empty description="暂无指标关系数据" />
          </template>
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'direction'">
              <div class="relation-direction">
                <Tag :color="getDirectionColor(record)">
                  {{ getDirectionLabel(record) }}
                </Tag>
                <span class="relation-direction__hint">
                  {{ getDirectionHint(record) }}
                </span>
              </div>
            </template>

            <template v-else-if="column.key === 'relatedTarget'">
              <div class="related-target">
                <div class="related-target__header">
                  <span class="related-target__name">
                    {{ formatDisplayValue(record.CELL_REL_NAME, record.CELL_REL) }}
                  </span>
                  <Tag :color="isCrossReport(record) ? 'purple' : 'default'">
                    {{ isCrossReport(record) ? '跨报表' : '同报表' }}
                  </Tag>
                </div>
                <div class="related-target__meta">
                  报表ID {{ formatDisplayValue(record.REPORT_REL) }}
                </div>
                <div class="related-target__meta">
                  单元格 {{ formatDisplayValue(record.CELL_REL) }}
                </div>
              </div>
            </template>

            <template v-else-if="column.key === 'relationType'">
              <div class="relation-type">
                <Tag :color="getCalcTypeColor(record.CALC_TYPE)">
                  {{ formatDisplayValue(record.CALC_TYPE) }}
                </Tag>
                <span class="relation-type__group">
                  公式组 {{ formatDisplayValue(record.GROUP_ID) }}
                </span>
              </div>
            </template>

            <template v-else-if="column.key === 'desc'">
              <div class="relation-desc">
                <div class="relation-desc__label">{{ getDescLabel(record) }}</div>
                <div class="relation-desc__value">
                  {{ getDescText(record) }}
                </div>
              </div>
            </template>
          </template>
        </Table>
      </div>

      <div class="mt-auto flex justify-end border-t pt-4">
        <Button @click="handleClose">关闭</Button>
      </div>
    </div>
  </Drawer>
</template>

<style scoped>
:deep(.relation-table-wrapper .ant-table-container) {
  overflow: hidden;
  border-radius: 0.75rem;
}

:deep(.relation-table-wrapper .ant-empty-description) {
  color: rgb(107 114 128);
}

.dark :deep(.relation-table-wrapper .ant-empty-description) {
  color: rgb(156 163 175);
}

.relation-direction {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.relation-direction__hint {
  font-size: 12px;
  line-height: 1.5;
  color: rgb(107 114 128);
}

.related-target {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.related-target__header {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
}

.related-target__name {
  font-weight: 600;
  color: rgb(17 24 39);
}

.related-target__meta {
  font-family: ui-monospace, SFMono-Regular, 'SF Mono', Consolas, monospace;
  font-size: 12px;
  color: rgb(107 114 128);
}

.relation-type {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.relation-type__group {
  font-size: 12px;
  color: rgb(107 114 128);
}

.relation-desc {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.relation-desc__label {
  font-size: 12px;
  color: rgb(156 163 175);
}

.relation-desc__value {
  line-height: 1.6;
  color: rgb(31 41 55);
  white-space: normal;
  word-break: break-word;
}

.dark .related-target__name,
.dark .relation-desc__value {
  color: rgb(229 231 235);
}

.dark .related-target__meta,
.dark .relation-direction__hint,
.dark .relation-type__group {
  color: rgb(156 163 175);
}
</style>
