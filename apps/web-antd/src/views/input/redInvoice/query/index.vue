<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import type { InputEimsHzqrd } from '#/api/input/redInvoice/query/model';

import { Page, useVbenDrawer } from '@vben/common-ui';
import { Space } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { listQuery, queryExport } from '#/api/input/redInvoice/query';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns, querySchema } from './data';
import queryDrawer from './query-drawer.vue';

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
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        return await listQuery({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'uuid',
  },
  id: 'input-red-invoice-query-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

const [QueryDrawer, drawerApi] = useVbenDrawer({
  connectedComponent: queryDrawer,
});

function handleDownloadExcel() {
  commonDownloadExcel(
    queryExport,
    '红字发票查询',
    tableApi.formApi.form.values,
  );
}

function handleEdit(record: InputEimsHzqrd) {
  const rawRecord = record as InputEimsHzqrd & {
    id?: number | string;
    uuid?: number | string;
  };

  drawerApi.setData({
    id: rawRecord.id ?? rawRecord.uuid,
    record: { ...rawRecord },
    uuid: rawRecord.uuid,
  });
  drawerApi.open();
}
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="红字发票查询">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['input:redInvoice:query:export']"
            @click="handleDownloadExcel"
          >
            导出
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <GhostButton @click="handleEdit(row)">
            编辑
          </GhostButton>
        </Space>
      </template>
    </BasicTable>
    <QueryDrawer @reload="tableApi.query()" />
  </Page>
</template>