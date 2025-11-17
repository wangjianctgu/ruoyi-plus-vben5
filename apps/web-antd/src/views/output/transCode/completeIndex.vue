<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { Page, useVbenModal } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';

import { Modal, Popconfirm, Space } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  transCodeCompleteList,
  transCodeCompleteExport,
} from '#/api/output/transCode';
import { commonDownloadExcel } from '#/utils/file/download';

import transCodeModal from './transCode-modal.vue';
import { columns, querySchema } from './data';
import type { TransCode } from '#/api/output/transCode/model';

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 100,
    componentProps: {
      allowClear: true,
    },
  },
  schema: querySchema(),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  handleReset: async () => {
    const { formApi, reload } = tableApi;
    await formApi.resetForm();
    const formValues = formApi.form.values;
    formApi.setLatestSubmissionValues(formValues);
    await reload(formValues);
  },
};

const gridOptions: VxeGridProps = {
  checkboxConfig: {
    // 高亮
    highlight: true,
    // 翻页时保留选中状态
    reserve: true,
  },
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        return await transCodeCompleteList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'transCode',
  },
  id: 'output-transCode-complete-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});
const [TransCodeModal, modalApi] = useVbenModal({
  connectedComponent: transCodeModal,
});

function handleView(record: TransCode) {
  modalApi.setData({ id: record.transCode, updataType: 'complete' });
  modalApi.open();
}

function handleDownloadExcel() {
  commonDownloadExcel(
    transCodeCompleteExport,
    '交易编码',
    tableApi.formApi.form.values,
    {},
  );
}
</script>

<template>
  <Page :auto-content-height="true">
    <BasicTable table-title="交易编码通过列表">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['output:transCode:completeExport']"
            @click="handleDownloadExcel"
          >
            {{ $t('pages.common.export') }}
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <ghost-button
            v-access:code="['output:transCode:completeQuery']"
            @click.stop="handleView(row)"
          >
            {{ $t('pages.common.view') }}
          </ghost-button>
        </Space>
      </template>
    </BasicTable>
    <TransCodeModal @reload="tableApi.query()" />
  </Page>
</template>
