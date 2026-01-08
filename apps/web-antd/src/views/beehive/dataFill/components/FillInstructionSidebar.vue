<script setup lang="ts">
import { CloseOutlined, InfoCircleOutlined } from '@ant-design/icons-vue';
import { Button, Empty, Spin } from 'ant-design-vue';

interface Props {
  visible: boolean;
  loading: boolean;
  currentCellInfo?: null | {
    colId: string;
    colName: string;
    rowId: string;
    rowName: string;
    value: string;
  };
  instructionContent: string;
}

defineProps<Props>();

const emit = defineEmits(['close']);
</script>

<template>
  <div
    v-if="visible"
    class="fill-instruction-sidebar border-l border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-[#1f1f1f]"
  >
    <div
      class="sidebar-header flex items-center justify-between border-b border-gray-100 p-4 dark:border-gray-700"
    >
      <div
        class="flex items-center gap-2 text-base font-bold text-gray-800 dark:text-gray-200"
      >
        <InfoCircleOutlined />
        填报说明
      </div>
      <Button type="text" shape="circle" @click="emit('close')">
        <template #icon><CloseOutlined /></template>
      </Button>
    </div>

    <div class="sidebar-content h-[calc(100%-60px)] overflow-y-auto p-4">
      <div
        v-if="currentCellInfo"
        class="cell-info mb-4 rounded-md bg-blue-50 p-3 dark:bg-blue-900/20"
      >
        <div
          class="grid grid-cols-2 gap-2 text-sm text-gray-600 dark:text-gray-400"
        >
          <div>
            <span class="font-medium">行:</span> {{ currentCellInfo.rowName }}
          </div>
          <div>
            <span class="font-medium">列:</span> {{ currentCellInfo.colName }}
          </div>
        </div>
      </div>

      <div class="instruction-content">
        <Spin :spinning="loading">
          <div
            v-if="instructionContent"
            class="prose dark:prose-invert"
            v-html="instructionContent"
          ></div>
          <Empty v-else description="暂无说明" />
        </Spin>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fill-instruction-sidebar {
  position: fixed;
  top: 60px; /* Adjust based on header height */
  right: 0;
  bottom: 0;
  z-index: 100;
  width: 350px;
  transition: transform 0.3s ease;
}

.cell-info span {
  color: #333;
}
</style>
