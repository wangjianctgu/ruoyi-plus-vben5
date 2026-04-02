<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import type { InputRedInvoiceHzqrd } from '#/api/input/redInvoice/hzqrd/model';

import { Page, useVbenDrawer } from '@vben/common-ui';
import { Space } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  listRedInvoiceHzqrd,
  redInvoiceHzqrdExport,
  redInvoiceHzqrdInfo,
  redInvoiceHzqrdAdd,
  redInvoiceHzqrdUpdate,
} from '#/api/input/redInvoice/hzqrd';
import { commonDownloadExcel } from '#/utils/file/download';

import ConfirmQueryDrawer from './confirmQuery-drawer.vue';
import { columns, querySchema } from './data';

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
  columns,
  height: 'auto',
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        return await listRedInvoiceHzqrd({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  id: 'input-red-invoice-confirmQuery-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

const [ConfirmQueryDrawerInstance, drawerApi] = useVbenDrawer({
  connectedComponent: ConfirmQueryDrawer,
});

function handleAdd() {
  drawerApi.setData({});
  drawerApi.open();
}

function handleEdit(record: InputRedInvoiceHzqrd) {
  drawerApi.setData({ uuid: record.uuid });
  drawerApi.open();
}

function handleDownloadExcel() {
  commonDownloadExcel(
    redInvoiceHzqrdExport,
    '红字确认单查询',
    tableApi.formApi.form.values,
  );
}
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="红字确认单查询">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['input:redInvoice:hzqrd:export']"
            @click="handleDownloadExcel"
          >
            导出
          </a-button>
          <a-button
            type="primary"
            v-access:code="['input:redInvoice:hzqrd:add']"
            @click="handleAdd"
          >
            新增
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <GhostButton
            v-access:code="['input:redInvoice:hzqrd:edit']"
            @click="handleEdit(row)"
          >
            修改
          </GhostButton>
        </Space>
      </template>
    </BasicTable>
    <ConfirmQueryDrawerInstance @reload="tableApi.query()" />
  </Page>
</template>
