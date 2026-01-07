<script setup lang="ts">
import { computed } from 'vue';

import { Button, Drawer, Empty, Tree } from 'ant-design-vue';

interface Props {
  visible: boolean;
  loading: boolean;
  cellInfo: {
    colId?: string;
    rowId?: string;
  };
  treeData: any[];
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

function formatTraceText(text: string) {
  if (!text) return '';
  // Highlight keywords or patterns if needed
  return text.replaceAll(
    /(\[[^\]]+\])/g,
    '<span class="text-blue-600 font-bold">$1</span>',
  );
}
</script>

<template>
  <!-- eslint-disable vue/html-closing-bracket-newline -->
  <Drawer
    v-model:visible="drawerVisible"
    title="公式计算追溯"
    width="45%"
    @close="handleClose"
  >
    <div v-loading="loading" class="flex h-full flex-col gap-4">
      <div v-if="cellInfo.rowId" class="text-sm text-gray-500">
        单元格:
        <span class="font-bold text-gray-800"
          >{{ cellInfo.rowId }}#{{ cellInfo.colId }}</span
        >
      </div>

      <div class="flex-1 overflow-auto rounded border bg-gray-50 p-2">
        <Tree
          v-if="treeData && treeData.length > 0"
          :tree-data="treeData"
          :field-names="{ title: 'text', key: 'id', children: 'children' }"
          default-expand-all
          class="bg-transparent"
        >
          <template #title="{ text }">
            <span v-html="formatTraceText(text)"></span>
          </template>
        </Tree>
        <Empty v-else-if="!loading" description="未查找到公式详情" />
      </div>

      <div class="mt-auto flex justify-end border-t pt-4">
        <Button @click="handleClose">关闭</Button>
      </div>
    </div>
  </Drawer>
</template>

<style scoped>
:deep(.ant-tree-node-content-wrapper) {
  height: auto;
  padding: 4px 0;
  white-space: normal;
}
</style>
