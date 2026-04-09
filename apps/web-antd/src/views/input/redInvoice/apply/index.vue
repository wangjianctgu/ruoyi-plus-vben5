<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';

import { h, ref } from 'vue';

import { Page } from '@vben/common-ui';

import { message, Modal, Select, Space } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { exportApply, listApply } from '#/api/input/redInvoice/apply';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns, querySchema } from './data';

const applyReason = ref<string>('01');

const applyReasonOptions = [
  { label: '开票有误', value: '01' },
  { label: '销货退回', value: '02' },
  { label: '服务中止', value: '03' },
  { label: '销售折让', value: '04' },
];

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
  commonDownloadExcel(
    exportApply,
    '红冲申请列表',
    tableApi.formApi.form.values,
  );
}

function handleRedApply() {
  const selectedRows = tableApi.grid?.getCheckboxRecords() || [];
  if (selectedRows.length === 0) {
    message.warning('请选择一条消息');
    return;
  }
  if (selectedRows.length > 1) {
    message.warning('请只选择一条消息');
    return;
  }

  Modal.confirm({
    title: '选择申请原因',
    width: 500,
    content: () => {
      return h('div', { style: { padding: '20px 0' } }, [
        h('div', { style: { marginBottom: '10px' } }, '申请原因：'),
        h(Select, {
          value: applyReason.value,
          'onUpdate:value': (value: string) => {
            applyReason.value = value;
          },
          style: { width: '100%' },
          options: applyReasonOptions,
        }),
      ]);
    },
    okText: '申请',
    cancelText: '取消',
    onOk: () => {
      message.warning('未查询到相关纳税人识别号乐企信息');
    },
  });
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
