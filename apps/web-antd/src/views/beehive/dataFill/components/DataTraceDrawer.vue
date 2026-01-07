<script setup lang="ts">
import { computed, ref, watch } from 'vue';

import { SyncOutlined } from '@ant-design/icons-vue';
import { Button, Drawer, message, Space, Table } from 'ant-design-vue';

import { getDataTrace } from '#/api/beehive/dataFill';

interface Props {
  visible: boolean;
  cellInfo: {
    colId?: string;
    colName?: string;
    colValue?: string;
    rowId?: string;
    rowName?: string;
  };
  traceParams: any;
}

const props = defineProps<Props>();
const emit = defineEmits(['update:visible', 'close']);

const loading = ref(false);
const traceData = ref<any[]>([]);

const drawerVisible = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val),
});

const columns = [
  { title: '层级', dataIndex: 'level', width: 70, align: 'center' as const },
  { title: '机构', dataIndex: 'text' },
  {
    title: '当前值',
    dataIndex: 'colValue',
    width: 120,
    align: 'right' as const,
  },
  {
    title: '初始值',
    dataIndex: 'initValue',
    width: 120,
    align: 'right' as const,
  },
  {
    title: '上期值',
    dataIndex: 'sqValue',
    width: 120,
    align: 'right' as const,
  },
  {
    title: '同期值',
    dataIndex: 'snmValue',
    width: 120,
    align: 'right' as const,
  },
  {
    title: '比上期差',
    dataIndex: 'bsqcValue',
    width: 120,
    align: 'right' as const,
  },
  {
    title: '修改值',
    dataIndex: 'modifyValue',
    width: 120,
    align: 'right' as const,
  },
];

const flattenedData = computed(() => {
  const result: any[] = [];
  const flatten = (nodes: any[], level = 0) => {
    if (!nodes || !Array.isArray(nodes)) return;
    nodes.forEach((node) => {
      result.push({
        ...node,
        level: level + 1,
      });
      if (node.children && node.children.length > 0) {
        flatten(node.children, level + 1);
      }
    });
  };
  flatten(traceData.value);
  return result;
});

async function loadTraceData() {
  if (!props.cellInfo.rowId || !props.cellInfo.colId) return;

  try {
    loading.value = true;
    const res = await getDataTrace({
      rowId: props.cellInfo.rowId,
      colId: props.cellInfo.colId,
      ...props.traceParams,
    });
    traceData.value = res || [];
  } catch (error: any) {
    message.error(`获取追溯数据失败: ${error.message}`);
  } finally {
    loading.value = false;
  }
}

function formatNumber(value: any) {
  if (value === undefined || value === null || value === '') return '-';
  const num = Number.parseFloat(value);
  if (Number.isNaN(num)) return value;
  return num.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function handleClose() {
  drawerVisible.value = false;
  emit('close');
}

watch(
  () => props.visible,
  (newVal) => {
    if (newVal) {
      if (props.traceParams?.preloadedData) {
        traceData.value = props.traceParams.preloadedData;
      } else {
        loadTraceData();
      }
    }
  },
);
</script>

<template>
  <!-- eslint-disable vue/html-closing-bracket-newline -->
  <Drawer
    v-model:visible="drawerVisible"
    title="数据追溯"
    width="80%"
    @close="handleClose"
  >
    <div class="flex h-full flex-col gap-4">
      <div
        class="grid grid-cols-2 gap-4 rounded bg-gray-50 p-4 text-sm lg:grid-cols-4"
      >
        <div class="flex items-center gap-2">
          <span class="text-gray-500">位置:</span>
          <span class="font-bold"
            >{{ cellInfo.rowId }}#{{ cellInfo.colId }}</span
          >
        </div>
        <div class="flex items-center gap-2">
          <span class="text-gray-500">行名:</span>
          <span class="font-bold">{{ cellInfo.rowName }}</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="text-gray-500">列名:</span>
          <span class="font-bold">{{ cellInfo.colName }}</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="text-gray-500">当前值:</span>
          <span class="font-mono font-bold text-blue-600">{{
            cellInfo.colValue
          }}</span>
        </div>
      </div>

      <Table
        :columns="columns"
        :data-source="flattenedData"
        :loading="loading"
        :pagination="false"
        size="middle"
        :scroll="{ y: 'calc(100vh - 350px)' }"
        bordered
      >
        <template #bodyCell="{ column, text }">
          <template v-if="column.dataIndex === 'level'">
            <span
              class="inline-flex h-6 w-6 items-center justify-center rounded-full bg-blue-500 text-xs font-bold text-white"
            >
              {{ text }}
            </span>
          </template>
          <template v-else-if="column.dataIndex === 'colValue'">
            <span class="font-mono font-bold text-blue-600">{{
              formatNumber(text)
            }}</span>
          </template>
          <template
            v-else-if="
              ['initValue', 'sqValue', 'snmValue', 'modifyValue'].includes(
                column.dataIndex as string,
              )
            "
          >
            <span class="font-mono">{{ formatNumber(text) }}</span>
          </template>
          <template v-else-if="column.dataIndex === 'bsqcValue'">
            <span
              class="font-mono font-bold"
              :class="{
                'text-green-600': parseFloat(text || 0) > 0,
                'text-red-600': parseFloat(text || 0) < 0,
              }"
            >
              {{ formatNumber(text) }}
            </span>
          </template>
        </template>
      </Table>

      <div class="mt-auto flex justify-end border-t pt-4">
        <Space>
          <Button @click="loadTraceData" :loading="loading">
            <template #icon><SyncOutlined /></template>
            刷新
          </Button>
          <Button @click="handleClose">关闭</Button>
        </Space>
      </div>
    </div>
  </Drawer>
</template>

<style scoped>
:deep(.ant-table-wrapper) {
  background: white;
}
</style>
