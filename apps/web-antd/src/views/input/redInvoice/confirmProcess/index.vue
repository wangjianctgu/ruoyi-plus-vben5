<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { Page, useVbenDrawer, useVbenModal } from '@vben/common-ui';
import { message, Modal } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  exportConfirmProcess,
  listConfirmProcess,
} from '#/api/input/redInvoice/confirmProcess';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns, querySchema } from './data';
import ConfirmProcessDrawer from './confirm-process-drawer.vue';
import SyncModal from './sync-modal.vue';

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 120,
    componentProps: {
      allowClear: true,
    },
  },
  schema: querySchema(),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
};

const gridOptions: VxeGridProps = {
  columns: [
    { type: 'checkbox', width: 60, fixed: 'left' },
    ...columns,
  ],
  height: 'auto',
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        return await listConfirmProcess({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  id: 'input-red-invoice-confirmProcess-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({ formOptions, gridOptions });

const [SyncModalComponent, syncModalApi] = useVbenModal({
  connectedComponent: SyncModal,
});
const [ConfirmProcessDrawerComponent, drawerApi] = useVbenDrawer({
  connectedComponent: ConfirmProcessDrawer,
});

type ConfirmProcessRow = {
  id?: number | string;
  uuid?: number | string;
  [key: string]: unknown;
};

function handleDownloadExcel() {
  commonDownloadExcel(
    exportConfirmProcess,
    '红字确认单处理',
    tableApi.formApi.form.values,
  );
}

function handleSync() {
  syncModalApi.setData({});
  syncModalApi.open();
}

function handleEdit(record: ConfirmProcessRow) {
  drawerApi.setData({
    id: record.id ?? record.uuid,
    record: { ...record },
    uuid: record.uuid,
  });
  drawerApi.open();
}

function handleAgree() {
  const selectedRows = tableApi.grid?.getCheckboxRecords() || [];
  if (selectedRows.length !== 1) {
    message.warning('请选择一条数据');
    return;
  }
  Modal.confirm({
    title: '确认',
    content: '是否同意该红字确认单？',
    onOk: () => {
      message.warning('未连接乐企');
    },
  });
}

function handleDisagree() {
  const selectedRows = tableApi.grid?.getCheckboxRecords() || [];
  if (selectedRows.length !== 1) {
    message.warning('请选择一条数据');
    return;
  }
  Modal.confirm({
    title: '确认',
    content: '是否拒绝该红字确认单？',
    onOk: () => {
      message.warning('未连接乐企');
    },
  });
}

function handleRevoke() {
  const selectedRows = tableApi.grid?.getCheckboxRecords() || [];
  if (selectedRows.length !== 1) {
    message.warning('请选择一条数据');
    return;
  }
  Modal.confirm({
    title: '确认',
    content: '是否撤销该红字确认单？',
    onOk: () => {
      message.warning('未连接乐企');
    },
  });
}
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="红字确认单处理">
      <template #toolbar-tools>
        <a-space>
          <a-button
            v-access:code="['input:redInvoice:confirmProcess:sync']"
            type="default"
            class="btn-primary-outline"
            @click="handleSync"
          >
            同步
          </a-button>
          <a-button
            v-access:code="['input:redInvoice:confirmProcess:agree']"
            type="default"
            class="btn-success-outline"
            @click="handleAgree"
          >
            同意
          </a-button>
          <a-button
            v-access:code="['input:redInvoice:confirmProcess:disagree']"
            type="default"
            class="btn-error-outline"
            @click="handleDisagree"
          >
            不同意
          </a-button>
          <a-button
            v-access:code="['input:redInvoice:confirmProcess:revoke']"
            type="default"
            class="btn-warning-outline"
            @click="handleRevoke"
          >
            撤销
          </a-button>
          <a-button
            v-access:code="['input:redInvoice:confirmProcess:export']"
            @click="handleDownloadExcel"
          >
            导出
          </a-button>
        </a-space>
      </template>
      <template #action="{ row }">
        <a-space>
          <GhostButton @click="handleEdit(row)">
            编辑
          </GhostButton>
        </a-space>
      </template>
    </BasicTable>
    <SyncModalComponent @reload="tableApi.query()" />
    <ConfirmProcessDrawerComponent @reload="tableApi.query()" />
  </Page>
</template>

<style scoped>
:deep(.ant-btn) {
  margin-right: 8px;
}
:deep(.ant-btn:last-child) {
  margin-right: 0;
}

:deep(.btn-primary-outline) {
  background-color: transparent;
  border-color: #1890ff;
  color: #1890ff;
}
:deep(.btn-primary-outline:hover) {
  background-color: #1890ff;
  color: white;
}

:deep(.btn-success-outline) {
  background-color: transparent;
  border-color: #52c41a;
  color: #52c41a;
}
:deep(.btn-success-outline:hover) {
  background-color: #52c41a;
  color: white;
}

:deep(.btn-error-outline) {
  background-color: transparent;
  border-color: #ff4d4f;
  color: #ff4d4f;
}
:deep(.btn-error-outline:hover) {
  background-color: #ff4d4f;
  color: white;
}

:deep(.btn-warning-outline) {
  background-color: transparent;
  border-color: #faad14;
  color: #faad14;
}
:deep(.btn-warning-outline:hover) {
  background-color: #faad14;
  color: white;
}
</style>
