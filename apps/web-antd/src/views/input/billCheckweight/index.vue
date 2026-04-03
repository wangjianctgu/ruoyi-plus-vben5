<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { InputBillCheckweight } from '#/api/input/billCheckweight/model';

import { Page, useVbenDrawer, useVbenModal } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';

import { Modal, Space } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  billCheckweightExport,
  billCheckweightImportTemplate,
  billCheckweightList,
  billCheckweightRemove,
} from '#/api/input/billCheckweight';
import { commonDownloadExcel } from '#/utils/file/download';

import { buildQueryParams, columns, querySchema } from './data';
import DetailDrawer from './detail-drawer.vue';
import ImportModal from './import-modal.vue';

const formOptions: VbenFormProps = {
  commonConfig: {
    componentProps: {
      allowClear: true,
    },
    labelWidth: 110,
  },
  schema: querySchema(),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
};

const gridOptions: VxeGridProps = {
  checkboxConfig: {
    highlight: true,
    reserve: true,
  },
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        return await billCheckweightList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...buildQueryParams(formValues),
        });
      },
    },
  },
  rowConfig: {
    keyField: 'id',
  },
  id: 'input-bill-checkweight-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

const [DetailDrawerInstance, drawerApi] = useVbenDrawer({
  connectedComponent: DetailDrawer,
});

const [ImportModalInstance, importModalApi] = useVbenModal({
  connectedComponent: ImportModal,
});

function getSelectedRows() {
  const currentRows =
    ((tableApi.grid?.getCheckboxRecords?.() || []) as InputBillCheckweight[]) ??
    [];
  const reserveRows =
    ((tableApi.grid?.getCheckboxReserveRecords?.() ||
      []) as InputBillCheckweight[]) ?? [];

  return [...currentRows, ...reserveRows].filter(
    (row, index, rows) =>
      rows.findIndex((item) => item.id === row.id) === index,
  );
}

function handleOpenDetail(record: InputBillCheckweight) {
  drawerApi.setData({ id: record.id });
  drawerApi.open();
}

function handleOpenImport() {
  importModalApi.setData({});
  importModalApi.open();
}

function handleExport() {
  commonDownloadExcel(
    billCheckweightExport,
    '发票验重台账',
    buildQueryParams(tableApi.formApi.form.values),
  );
}

function handleDownloadTemplate() {
  commonDownloadExcel(billCheckweightImportTemplate, '发票验重导入模板');
}

async function handleDelete(row: InputBillCheckweight) {
  await billCheckweightRemove([row.id]);
  await reloadTable();
}

function handleMultiDelete() {
  const rows = getSelectedRows();
  const ids = rows.map((row) => row.id);
  if (ids.length === 0) {
    return;
  }

  Modal.confirm({
    content: `确认删除选中的 ${ids.length} 条验重记录吗？`,
    okType: 'danger',
    title: '提示',
    onOk: async () => {
      await billCheckweightRemove(ids);
      await reloadTable();
    },
  });
}

async function reloadTable() {
  tableApi.grid?.clearCheckboxRow?.();
  tableApi.grid?.clearCheckboxReserve?.();
  await tableApi.query();
}
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="发票验重">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['input:billcheckweight:import']"
            @click="handleDownloadTemplate"
          >
            下载模板
          </a-button>
          <a-button
            v-access:code="['input:billcheckweight:export']"
            @click="handleExport"
          >
            导出台账
          </a-button>
          <a-button
            type="primary"
            v-access:code="['input:billcheckweight:import']"
            @click="handleOpenImport"
          >
            导入验重
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            v-access:code="['input:billcheckweight:remove']"
            @click="handleMultiDelete"
          >
            删除
          </a-button>
        </Space>
      </template>

      <template #action="{ row }">
        <Space>
          <GhostButton
            v-access:code="['input:billcheckweight:query']"
            @click="handleOpenDetail(row)"
          >
            详情
          </GhostButton>
          <Popconfirm
            :get-popup-container="getVxePopupContainer"
            placement="left"
            title="确认删除？"
            @confirm="handleDelete(row)"
          >
            <GhostButton
              danger
              v-access:code="['input:billcheckweight:remove']"
              @click.stop=""
            >
              删除
            </GhostButton>
          </Popconfirm>
        </Space>
      </template>
    </BasicTable>

    <DetailDrawerInstance />
    <ImportModalInstance @success="reloadTable" />
  </Page>
</template>
