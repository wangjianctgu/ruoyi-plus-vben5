<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { Page } from '@vben/common-ui';
import { message, Space } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { exportApply, listApply } from '#/api/input/redInvoice/apply';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns, querySchema } from './data';

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 90,
    componentProps: {
      allowClear: true,
    },
  },
  schema: querySchema(),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
};

const gridOptions: VxeGridProps = {
  columns,
  height: 'auto',
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        return await listApply({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  id: 'input-red-invoice-apply-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({ formOptions, gridOptions });

function handleExport() {
  commonDownloadExcel(exportApply, '红冲申请列表', tableApi.formApi.form.values);
}

function handleRedApply() {
  message.warning('未配置乐企或其他接入');
}
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="红冲申请">
      <template #toolbar-tools>
        <Space>
          <a-button @click="handleExport">导出</a-button>
          <a-button type="primary" @click="handleRedApply">红冲申请</a-button>
        </Space>
      </template>
    </BasicTable>
  </Page>
</template>
