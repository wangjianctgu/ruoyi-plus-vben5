<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { InputBillInfo } from '#/api/input/redInvoice/billinfo/model';

import { Page, useVbenDrawer } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';

import { Modal, Popconfirm, Space } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  billInfoExport,
  billInfoList,
  billInfoRemove,
} from '#/api/input/redInvoice/billinfo';
import { commonDownloadExcel } from '#/utils/file/download';

import BillInfoDrawer from './billinfo-drawer.vue';
import { buildQueryParams, columns, querySchema } from './data';

const formOptions: VbenFormProps = {
  commonConfig: {
    componentProps: {
      allowClear: true,
    },
    labelWidth: 100,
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
        return await billInfoList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...buildQueryParams(formValues),
        });
      },
    },
  },
  rowConfig: {
    keyField: 'billId',
  },
  id: 'input-red-invoice-billinfo-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

const [BillInfoDrawerInstance, drawerApi] = useVbenDrawer({
  connectedComponent: BillInfoDrawer,
});

function handleAdd() {
  drawerApi.setData({});
  drawerApi.open();
}

function handleEdit(record: InputBillInfo) {
  drawerApi.setData({ id: record.billId });
  drawerApi.open();
}

async function handleDelete(row: InputBillInfo) {
  await billInfoRemove([row.billId]);
  await tableApi.query();
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: InputBillInfo) => row.billId);
  Modal.confirm({
    content: `确认删除选中的 ${ids.length} 条记录吗？`,
    okType: 'danger',
    title: '提示',
    onOk: async () => {
      await billInfoRemove(ids);
      await tableApi.query();
    },
  });
}

function handleDownloadExcel() {
  commonDownloadExcel(
    billInfoExport,
    '票据管理',
    buildQueryParams(tableApi.formApi.form.values),
  );
}
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="票据管理">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['input:billinfo:export']"
            @click="handleDownloadExcel"
          >
            导出
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            type="primary"
            v-access:code="['input:billinfo:remove']"
            @click="handleMultiDelete"
          >
            删除
          </a-button>
          <a-button
            type="primary"
            v-access:code="['input:billinfo:add']"
            @click="handleAdd"
          >
            新增
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <GhostButton
            v-access:code="['input:billinfo:edit']"
            @click="handleEdit(row)"
          >
            修改
          </GhostButton>
          <Popconfirm
            :get-popup-container="getVxePopupContainer"
            placement="left"
            title="确认删除？"
            @confirm="handleDelete(row)"
          >
            <GhostButton
              danger
              v-access:code="['input:billinfo:remove']"
              @click.stop=""
            >
              删除
            </GhostButton>
          </Popconfirm>
        </Space>
      </template>
    </BasicTable>
    <BillInfoDrawerInstance @reload="tableApi.query()" />
  </Page>
</template>
