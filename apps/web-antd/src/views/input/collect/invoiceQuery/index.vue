<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';

import { Page } from '@vben/common-ui';

import { Space } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { billInfoList, exportBillInfo } from '#/api/input/billInfo';
import { commonDownloadExcel } from '#/utils/file/download';

import { buildQueryParams, columns, querySchema } from './data';

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 100,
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
        return await billInfoList({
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
  id: 'input-bill-info-query',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

async function handleExport() {
  const formValues = await tableApi.formApi.getValues();
  await commonDownloadExcel(
    exportBillInfo,
    '发票信息导出',
    buildQueryParams(formValues),
  );
}
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="发票综合查询">
      <template #toolbar-tools>
        <Space>
          <a-button
            type="primary"
            v-access:code="['input:billinfo:export']"
            @click="handleExport"
          >
            导出台账
          </a-button>
        </Space>
      </template>
    </BasicTable>
  </Page>
</template>
