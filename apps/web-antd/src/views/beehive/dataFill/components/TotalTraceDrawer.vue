<script setup lang="ts">
import { computed } from 'vue';

import { Button, Drawer, Empty, Table, Tag } from 'ant-design-vue';

interface Props {
  visible: boolean;
  loading: boolean;
  total?: number;
  cellInfo: {
    colId?: string;
    colName?: string;
    colValue?: string;
    rowId?: string;
    rowName?: string;
  };
  traceData: any[];
}

const props = defineProps<Props>();
const emit = defineEmits(['update:visible', 'close']);

const drawerVisible = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val),
});

const displayTotal = computed(() => props.total ?? props.traceData.length);

const columns = [
  {
    title: '机构',
    dataIndex: 'BANK_NAME',
    key: 'BANK_NAME',
    ellipsis: true,
    width: 180,
  },
  {
    title: '报表',
    dataIndex: 'REPORT_NAME',
    key: 'REPORT_NAME',
    ellipsis: true,
    width: 220,
  },
  {
    title: '指标',
    key: 'index',
    ellipsis: true,
  },
  {
    title: '数据日期',
    dataIndex: 'DATA_DATE',
    key: 'DATA_DATE',
    width: 140,
  },
  {
    title: '汇总值',
    dataIndex: 'COL_VALUE',
    key: 'COL_VALUE',
    align: 'right' as const,
    width: 160,
  },
];

function handleClose() {
  drawerVisible.value = false;
  emit('close');
}

function getRowKey(record: any, index?: number) {
  return [
    record?.REPORT_ID || '',
    record?.BANK_ID || '',
    record?.DATA_DATE || '',
    record?.ROW_ID || '',
    record?.COL_ID || '',
    index ?? 0,
  ].join('__');
}
</script>

<template>
  <Drawer
    v-model:visible="drawerVisible"
    title="汇总追溯"
    width="75%"
    @close="handleClose"
  >
    <div class="flex h-full flex-col gap-4">
      <div
        class="rounded-2xl border border-orange-100 bg-orange-50 p-4 text-gray-800 dark:border-orange-500/20 dark:bg-[#33261d] dark:text-gray-100"
      >
        <div class="grid grid-cols-2 gap-4 text-sm lg:grid-cols-4">
          <div class="flex flex-col">
            <span class="text-xs text-gray-500 dark:text-gray-400">位置</span>
            <span class="font-bold">
              {{ cellInfo.rowId }}#{{ cellInfo.colId }}
            </span>
          </div>
          <div class="flex flex-col">
            <span class="text-xs text-gray-500 dark:text-gray-400">当前值</span>
            <span
              class="font-mono font-bold text-orange-600 dark:text-orange-300"
            >
              {{ cellInfo.colValue || '-' }}
            </span>
          </div>
          <div class="flex flex-col">
            <span class="text-xs text-gray-500 dark:text-gray-400">行名</span>
            <span class="truncate font-bold" :title="cellInfo.rowName">{{
              cellInfo.rowName || '-'
            }}</span>
          </div>
          <div class="flex flex-col">
            <span class="text-xs text-gray-500 dark:text-gray-400">列名</span>
            <span class="truncate font-bold" :title="cellInfo.colName">{{
              cellInfo.colName || '-'
            }}</span>
          </div>
        </div>
      </div>

      <div class="flex items-center justify-between">
        <div class="text-sm font-medium text-gray-700 dark:text-gray-200">
          汇总明细
        </div>
        <Tag color="orange">共 {{ displayTotal }} 条</Tag>
      </div>

      <div
        class="summary-table-wrapper flex-1 overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700"
      >
        <Table
          :columns="columns"
          :data-source="traceData"
          :loading="loading"
          :pagination="false"
          :row-key="getRowKey"
          bordered
          size="middle"
          :scroll="{ y: 'calc(100vh - 360px)', x: 980 }"
        >
          <template #emptyText>
            <Empty description="暂无汇总追溯数据" />
          </template>
          <template #bodyCell="{ column, record, text }">
            <template v-if="column.key === 'BANK_NAME'">
              <div class="flex flex-col">
                <span class="font-medium text-gray-900 dark:text-gray-100">{{
                  text || '-'
                }}</span>
                <span
                  class="font-mono text-xs text-gray-400 dark:text-gray-500"
                >
                  {{ record.BANK_ID || '-' }}
                </span>
              </div>
            </template>
            <template v-else-if="column.key === 'REPORT_NAME'">
              <div class="flex flex-col">
                <span class="font-medium text-gray-900 dark:text-gray-100">
                  {{ text || record.REPORT_ID || '-' }}
                </span>
                <span
                  class="font-mono text-xs text-gray-400 dark:text-gray-500"
                >
                  {{ record.REPORT_ID || '-' }}
                </span>
              </div>
            </template>
            <template v-else-if="column.key === 'index'">
              <div class="flex flex-col">
                <span class="font-medium text-gray-900 dark:text-gray-100">
                  {{ record.ROW_NAME || record.ROW_ID || '-' }} /
                  {{ record.COL_NAME || record.COL_ID || '-' }}
                </span>
                <span
                  class="font-mono text-xs text-gray-400 dark:text-gray-500"
                >
                  {{ record.ROW_ID || '-' }}#{{ record.COL_ID || '-' }}
                </span>
              </div>
            </template>
            <template v-else-if="column.key === 'COL_VALUE'">
              <span
                class="font-mono font-bold text-orange-600 dark:text-orange-300"
              >
                {{ text || '0' }}
              </span>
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
:deep(.summary-table-wrapper .ant-table-container) {
  border-radius: 0.75rem;
  overflow: hidden;
}

:deep(.summary-table-wrapper .ant-empty-description) {
  color: rgb(107 114 128);
}

.dark :deep(.summary-table-wrapper .ant-empty-description) {
  color: rgb(156 163 175);
}
</style>
