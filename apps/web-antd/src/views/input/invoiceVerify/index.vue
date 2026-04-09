<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { Page, useVbenModal } from '@vben/common-ui';

import { Button, message, Space } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { exportInvoiceVerify, invoiceVerifyList, verifyInvoice } from '#/api/input/invoiceVerify';
import { columns, querySchema } from './data';
import ImportModal from './import-modal.vue';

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

const [ImportModalInstance, importModalApi] = useVbenModal({
  connectedComponent: ImportModal,
});

function handleImport() {
  importModalApi.open();
}

async function handleVerify() {
  const selectedRows = tableApi.grid.getCheckboxRecords();
  if (selectedRows.length === 0) {
    message.warning('请选择要查验的发票');
    return;
  }

  // 检查是否连接乐企
  // TODO: 这里需要调用实际的乐企连接状态检查接口
  const isLeQiConnected = false; // 暂时设置为 false，模拟未查询到相关纳税人识别号乐企信息
  if (!isLeQiConnected) {
    message.error('未查询到相关纳税人识别号乐企信息');
    return;
  }

  const ids = selectedRows.map((row: any) => row.id);
  await verifyInvoice(ids);
  message.success('查验请求已提交');
  await tableApi.query();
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
        <Space>
          <Button
            type="primary"
            v-access:code="['input:invoiceVerify:verify']"
            @click="handleVerify"
          >
            查验
          </Button>
          <Button
            v-access:code="['input:invoiceVerify:import']"
            @click="handleImport"
          >
            导入
          </Button>
          <Button
            v-access:code="['input:invoiceVerify:export']"
            @click="handleExport"
          >
            导出
          </Button>
        </Space>
      </template>
    </BasicTable>
    <ImportModalInstance @success="tableApi.query()" />
  </Page>
</template>
