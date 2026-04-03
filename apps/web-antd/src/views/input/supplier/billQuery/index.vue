<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { Page, useVbenModal } from '@vben/common-ui';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { billInfoList, exportBillInfo } from '#/api/input/billInfo';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns, querySchema } from './data';
import BillQueryModal from './bill-query-modal.vue';

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 100,
    componentProps: {
      allowClear: true,
    },
  },
  schema: querySchema(),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
  handleReset: async () => {
    const { formApi, reload } = tableApi;
    await formApi.resetForm();
    const formValues = formApi.form.values;
    formApi.setLatestSubmissionValues(formValues);
    await reload(formValues);
  },
};

const gridOptions: VxeGridProps = {
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        const params = { ...formValues };
        // 处理日期范围
        if (params.kprqRange && Array.isArray(params.kprqRange)) {
          params.kprqBegin = params.kprqRange[0];
          params.kprqEnd = params.kprqRange[1];
          delete params.kprqRange;
        }
        // 添加查询条件 DIS_STEP_ID = 'gyspj'
        params.disStepId = 'gyspj';

        return await billInfoList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...params,
        });
      },
    },
  },
  id: 'input-supplier-bill-query',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

const [BillQueryModalComponent, modalApi] = useVbenModal({
  connectedComponent: BillQueryModal,
});

// 导出功能
function handleDownloadExcel() {
  commonDownloadExcel(exportBillInfo, '供应商票据查询', {
    ...tableApi.formApi.form.values,
    disStepId: 'gyspj',
  });
}

// 查看功能
function handleView(record: any) {
  modalApi.setData({ id: record.id });
  modalApi.open();
}
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="供应商票据查询">
      <template #toolbar-tools>
        <a-space>
          <a-button
            @click="handleDownloadExcel"
          >
            导出
          </a-button>
        </a-space>
      </template>
      <template #action="{ row }">
        <a-space>
          <a-button
            type="link"
            size="small"
            @click="handleView(row)"
          >
            查看
          </a-button>
        </a-space>
      </template>
    </BasicTable>
    <BillQueryModalComponent @reload="tableApi.query()" />
  </Page>
</template>