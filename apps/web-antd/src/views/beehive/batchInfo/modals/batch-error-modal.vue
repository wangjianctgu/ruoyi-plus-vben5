<script setup lang="ts">
import type { VxeGridProps } from '#/adapter/vxe-table';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message, Tooltip } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { getBatchErrors } from '#/api/beehive/batchInfo';

import { errorColumns } from '../data';

const batchId = ref('');

const gridOptions: VxeGridProps = {
  columns: errorColumns,
  height: '500px',
  rowConfig: {
    // 基础行高即可，Typography 会处理内容
    isHover: true,
  },
  proxyConfig: {
    ajax: {
      query: async ({ page }) => {
        if (!batchId.value) return { rows: [], total: 0 };
        return await getBatchErrors({
          batchId: batchId.value,
          pageNum: page.currentPage,
          pageSize: page.pageSize,
        });
      },
    },
  },
};

const [BasicTable, tableApi] = useVbenVxeGrid({ gridOptions });

const [ModalInstance, modalApi] = useVbenModal({
  title: '错误详情',
  onOpenChange(isOpen) {
    if (isOpen) {
      const data = modalApi.getData<any>();
      if (data?.batchId) {
        batchId.value = data.batchId;
        tableApi.query();
      }
    }
  },
});

/**
 * 复制错误信息
 */
function handleCopy(msg: string) {
  navigator.clipboard.writeText(msg);
  message.success('已复制到剪贴板');
}
</script>

<template>
  <ModalInstance class="w-[1200px]">
    <div class="p-4">
      <BasicTable>
        <template #errorMsg="{ row }">
          <div class="flex items-start gap-2 py-2">
            <Tooltip placement="topLeft">
              <template #title>
                <div class="max-w-[400px] break-all text-xs">
                  {{ row.errorMsg }}
                </div>
              </template>
              <div class="error-text-line cursor-help">
                {{ row.errorMsg }}
              </div>
            </Tooltip>
            <a-button
              type="text"
              size="small"
              class="!flex h-5 w-5 shrink-0 items-center justify-center !p-0 text-gray-400 hover:text-primary"
              @click="handleCopy(row.errorMsg)"
            >
              <span class="icon-[ant-design--copy-outlined] text-sm"></span>
            </a-button>
          </div>
        </template>
      </BasicTable>
    </div>
  </ModalInstance>
</template>

<style scoped>
.error-text-line {
  display: -webkit-box;
  overflow: hidden;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  font-size: 13px;
  line-height: 1.5;
  color: #555;
  word-break: break-all;
  -webkit-box-orient: vertical;
}
</style>
