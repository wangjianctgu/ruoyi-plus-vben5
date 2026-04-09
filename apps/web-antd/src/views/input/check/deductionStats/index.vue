<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type {
  InputDeductStatistics,
  InputDeductStatisticsRecordBo,
} from '#/api/input/checkDeductionStats/model';

import { Page, useVbenModal } from '@vben/common-ui';

import { message, Space } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  checkDeductionStatsDetail,
  checkDeductionStatsList,
  checkDeductionStatsValidate,
} from '#/api/input/checkDeductionStats';

import {
  ACTION_APPLY,
  ACTION_CANCEL_APPLY,
  ACTION_CANCEL_CONFIRM,
  ACTION_CONFIRM,
  actionLabel,
  buildQueryParams,
  columns,
  querySchema,
} from './data';
import OperationModalComponent from './operation-modal.vue';

const formOptions: VbenFormProps = {
  commonConfig: {
    componentProps: {
      allowClear: true,
    },
    labelWidth: 110,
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
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        return await checkDeductionStatsList({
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
  id: 'input-check-deduction-stats-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

const [OperationModal, operationModalApi] = useVbenModal({
  connectedComponent: OperationModalComponent,
});

function getSelectedRows() {
  const currentRows =
    ((tableApi.grid?.getCheckboxRecords?.() ||
      []) as InputDeductStatistics[]) ?? [];
  const reserveRows =
    ((tableApi.grid?.getCheckboxReserveRecords?.() ||
      []) as InputDeductStatistics[]) ?? [];

  return [...currentRows, ...reserveRows].filter(
    (row, index, rows) =>
      rows.findIndex((item) => item.id === row.id) === index,
  );
}

function buildRecords(
  rows: InputDeductStatistics[],
): InputDeductStatisticsRecordBo[] {
  return rows.map(({ id }) => ({ id }));
}

async function openOperationModal(actionType: string) {
  const rows = getSelectedRows();
  if (rows.length === 0) {
    message.warning('请至少选择一条抵扣统计记录');
    return;
  }

  const records = buildRecords(rows);
  const hideLoading = message.loading({
    content: `正在准备“${actionLabel(actionType)}”明细...`,
    duration: 0,
  });

  try {
    await checkDeductionStatsValidate(records);
    const summary = await checkDeductionStatsDetail(records);
    operationModalApi.setData({
      actionType,
      records,
      summary,
    });
    operationModalApi.open();
  } catch (error) {
    console.error(`${actionLabel(actionType)}准备失败:`, error);
  } finally {
    hideLoading();
  }
}

function handleApply() {
  return openOperationModal(ACTION_APPLY);
}

function handleCancelApply() {
  return openOperationModal(ACTION_CANCEL_APPLY);
}

function handleConfirm() {
  return openOperationModal(ACTION_CONFIRM);
}

function handleCancelConfirm() {
  return openOperationModal(ACTION_CANCEL_CONFIRM);
}

async function handleOperateSuccess() {
  tableApi.grid?.clearCheckboxRow?.();
  tableApi.grid?.clearCheckboxReserve?.();
  await tableApi.query();
}
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="申请与撤销抵扣统计">
      <template #toolbar-tools>
        <Space>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            class="text-green-600"
            v-access:code="['input:checkDeductionStats:list']"
            @click="handleCancelConfirm"
          >
            撤销确认抵扣统计
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            type="primary"
            v-access:code="['input:checkDeductionStats:list']"
            @click="handleConfirm"
          >
            申请确认抵扣统计
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            class="text-green-600"
            v-access:code="['input:checkDeductionStats:list']"
            @click="handleCancelApply"
          >
            撤销抵扣统计
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            type="primary"
            v-access:code="['input:checkDeductionStats:list']"
            @click="handleApply"
          >
            申请抵扣统计
          </a-button>
        </Space>
      </template>
    </BasicTable>

    <OperationModal @success="handleOperateSuccess" />
  </Page>
</template>
