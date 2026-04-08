<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { Page } from '@vben/common-ui';

import { message, Upload } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { exportInvoiceVerify, importInvoiceVerify, invoiceVerifyList, verifyInvoice } from '#/api/input/invoiceVerify';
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
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        // 添加billsource=1的过滤条件
        return await invoiceVerifyList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          billsource: '1',
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'id',
  },
  id: 'input-invoice-verify-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

async function handleVerify() {
  const selectedRows = tableApi.grid.getCheckboxRecords();
  if (selectedRows.length === 0) {
    message.warning('请选择要查验的发票');
    return;
  }
  const ids = selectedRows.map((row: any) => row.id);
  await verifyInvoice(ids);
  message.success('查验请求已提交');
  await tableApi.query();
}

async function handleImport(file: File) {
  try {
    await importInvoiceVerify(file);
    message.success('导入成功');
    await tableApi.query();
  } catch (error) {
    message.error('导入失败');
  }
  return false;
}

async function handleExport() {
  const formValues = tableApi?.form?.getValues() || {};
  await exportInvoiceVerify({
    ...formValues,
    billsource: '1',
  });
}
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="发票查验">
      <template #toolbar-tools>
        <a-space>
          <a-button
            type="primary"
            v-access:code="['input:invoiceVerify:verify']"
            @click="handleVerify"
          >
            查验
          </a-button>
          <Upload
            :show-upload-list="false"
            :before-upload="handleImport"
            v-access:code="['input:invoiceVerify:import']"
          >
            <a-button>
              导入
            </a-button>
          </Upload>
          <a-button
            v-access:code="['input:invoiceVerify:export']"
            @click="handleExport"
          >
            导出
          </a-button>
        </a-space>
      </template>
    </BasicTable>
  </Page>
</template>
