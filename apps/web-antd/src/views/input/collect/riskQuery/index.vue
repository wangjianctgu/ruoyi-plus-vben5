<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';

import { Page, useVbenModal } from '@vben/common-ui';

import { Space } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { billInfoList, exportBillInfo } from '#/api/input/billInfo';
import { commonDownloadExcel } from '#/utils/file/download';

import { buildBillQueryParams, columns, querySchema } from './data';
import RiskQueryModal from './risk-query-modal.vue';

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
          ...buildBillQueryParams(formValues),
        });
      },
    },
  },
  rowConfig: {
    keyField: 'id',
  },
  id: 'input-risk-query',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

const [RiskQueryModalInstance, riskQueryModalApi] = useVbenModal({
  connectedComponent: RiskQueryModal,
});

function handleOpenRiskQuery() {
  riskQueryModalApi.open();
}

async function handleRiskQuerySuccess(payload: {
  endDate: string;
  startDate: string;
}) {
  await tableApi.formApi.setValues({
    kprqRange: [payload.startDate, payload.endDate],
  });
  const formValues = await tableApi.formApi.getValues();
  tableApi.formApi.setLatestSubmissionValues(formValues);
  await tableApi.query(formValues);
}

async function handleExport() {
  const formValues = await tableApi.formApi.getValues();
  await commonDownloadExcel(
    exportBillInfo,
    '风险信息查询结果',
    buildBillQueryParams(formValues),
  );
}
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="风险信息查询">
      <template #toolbar-tools>
        <Space>
          <a-button
            type="primary"
            v-access:code="['input:collect:task:risk']"
            @click="handleOpenRiskQuery"
          >
            执行风险查询
          </a-button>
          <a-button
            v-access:code="['input:billinfo:export']"
            @click="handleExport"
          >
            导出结果
          </a-button>
        </Space>
      </template>
    </BasicTable>
    <RiskQueryModalInstance @success="handleRiskQuerySuccess" />
  </Page>
</template>
