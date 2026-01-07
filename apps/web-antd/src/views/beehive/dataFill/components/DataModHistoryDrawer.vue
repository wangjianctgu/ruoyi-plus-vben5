<script setup lang="ts">
import { computed } from 'vue';

import {
  ClockCircleOutlined,
  InfoCircleOutlined,
  UserOutlined,
} from '@ant-design/icons-vue';
import {
  Avatar,
  Button,
  Card,
  Drawer,
  Empty,
  Space,
  Tag,
  Timeline,
} from 'ant-design-vue';

interface Props {
  visible: boolean;
  cellInfo: {
    colId?: string;
    colName?: string;
    colValue?: string;
    rowId?: string;
    rowName?: string;
  };
  historyData: {
    datas?: any[];
    total?: number;
  };
}

const props = defineProps<Props>();
const emit = defineEmits(['update:visible', 'close']);

const drawerVisible = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val),
});

function handleClose() {
  drawerVisible.value = false;
  emit('close');
}

function getModifyTypeTagColor(type: string) {
  const map: Record<string, string> = {
    初始化: 'blue',
    计算: 'green',
    手动修改: 'orange',
    修改: 'orange',
    导入: 'cyan',
    恢复: 'red',
  };
  return map[type] || 'default';
}

function formatValue(val: any) {
  if (val === null || val === undefined || val === '') return '0';
  return String(val);
}
</script>

<template>
  <!-- eslint-disable vue/html-closing-bracket-newline -->
  <Drawer
    v-model:visible="drawerVisible"
    title="数据修改历史"
    width="600px"
    @close="handleClose"
  >
    <div class="flex h-full flex-col gap-6">
      <!-- Cell Info -->
      <Card size="small" :bordered="false" class="bg-blue-50">
        <template #title>
          <Space><InfoCircleOutlined class="text-blue-500" /> 单元格信息</Space>
        </template>
        <div class="grid grid-cols-2 gap-y-2 text-sm">
          <div class="flex flex-col">
            <span class="text-uppercase text-xs text-gray-500">位置</span>
            <span class="font-bold"
              >{{ cellInfo.rowId }}#{{ cellInfo.colId }}</span
            >
          </div>
          <div class="flex flex-col">
            <span class="text-uppercase text-xs text-gray-500">当前值</span>
            <span class="font-mono font-bold text-blue-600">{{
              cellInfo.colValue
            }}</span>
          </div>
          <div class="flex flex-col">
            <span class="text-uppercase text-xs text-gray-500">行名</span>
            <span class="truncate font-bold" :title="cellInfo.rowName">{{
              cellInfo.rowName
            }}</span>
          </div>
          <div class="flex flex-col">
            <span class="text-uppercase text-xs text-gray-500">列名</span>
            <span class="truncate font-bold" :title="cellInfo.colName">{{
              cellInfo.colName
            }}</span>
          </div>
        </div>
      </Card>

      <!-- Timeline -->
      <div class="flex-1 overflow-auto pr-2">
        <h4 class="mb-4 flex items-center justify-between">
          <Space><ClockCircleOutlined class="text-blue-500" /> 修改历史</Space>
          <Tag v-if="historyData.total" color="blue">
            共 {{ historyData.total }} 条
          </Tag>
        </h4>

        <div v-if="historyData.datas && historyData.datas.length > 0">
          <Timeline mode="left">
            <Timeline.Item
              v-for="(item, index) in historyData.datas"
              :key="index"
              :color="getModifyTypeTagColor(item.MODIFY_TYPE)"
            >
              <Card
                size="small"
                class="mb-4 border-l-4 transition-shadow hover:shadow-md"
                :style="{
                  borderLeftColor: getModifyTypeTagColor(item.MODIFY_TYPE),
                }"
              >
                <div class="mb-2 flex items-center justify-between">
                  <span class="font-mono text-xs text-gray-400">{{
                    item.MODIFY_TIME
                  }}</span>
                  <Tag
                    :color="getModifyTypeTagColor(item.MODIFY_TYPE)"
                    size="small"
                  >
                    {{ item.MODIFY_TYPE }}
                  </Tag>
                </div>
                <div class="mb-2 flex items-center gap-2">
                  <Avatar :size="24">
                    <template #icon><UserOutlined /></template>
                  </Avatar>
                  <span class="text-sm font-medium">{{
                    item.USER_CNAME || item.USER_NAME || item.USER_ID
                  }}</span>
                </div>
                <div class="rounded border-l-2 border-blue-400 bg-gray-50 p-2">
                  <span class="block text-xs text-gray-500">修改值</span>
                  <span class="font-mono text-lg font-bold text-blue-600">{{
                    formatValue(item.COL_VALUE)
                  }}</span>
                </div>
              </Card>
            </Timeline.Item>
          </Timeline>
        </div>
        <Empty v-else description="暂无修改历史" />
      </div>

      <div class="mt-auto flex justify-end border-t pt-4">
        <Button @click="handleClose">关闭</Button>
      </div>
    </div>
  </Drawer>
</template>

<style scoped>
.text-uppercase {
  text-transform: uppercase;
}

:deep(.ant-timeline-item-content) {
  margin-left: 10px;
}
</style>
