<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { Page } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';

import { Space } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { listAudit, auditExport } from '#/api/input/redInvoice/audit';
import { commonDownloadExcel } from '#/utils/file/download';

import { buildQueryParams, columns, querySchema } from './data';

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 90,
    componentProps: {
      allowClear: true,
    },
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
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        return await listAudit({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...buildQueryParams(formValues),
        });
      },
    },
  },
  rowConfig: {
    keyField: 'uuid',
  },
  id: 'input-red-invoice-audit-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

function handleDownloadExcel() {
  commonDownloadExcel(
    auditExport,
    '红冲审核',
    buildQueryParams(tableApi.formApi.form.values),
  );
}
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="红冲审核">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['input:hzqrd:export']"
            @click="handleDownloadExcel"
          >
            导出
          </a-button>
        </Space>
      </template>
    </BasicTable>
  </Page>
</template>
