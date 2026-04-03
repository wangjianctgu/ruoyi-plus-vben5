<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { InputBillInfo } from '#/api/input/billInfo/model';

import { h } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';

import { message, Modal, Space } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  billInfoAccount,
  billInfoList,
  exportBillInfo,
} from '#/api/input/billInfo';
import { commonDownloadExcel } from '#/utils/file/download';

import AccountModalComponent from './account-modal.vue';
import {
  buildQueryParams,
  columns,
  isCurrentPeriodOperable,
  querySchema,
} from './data';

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
  id: 'input-bill-account-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

const [AccountModal, accountModalApi] = useVbenModal({
  connectedComponent: AccountModalComponent,
});

function getSelectedRows() {
  const currentRows =
    ((tableApi.grid?.getCheckboxRecords?.() || []) as InputBillInfo[]) ?? [];
  const reserveRows =
    ((tableApi.grid?.getCheckboxReserveRecords?.() || []) as InputBillInfo[]) ??
    [];

  return [...currentRows, ...reserveRows].filter(
    (row, index, rows) =>
      rows.findIndex((item) => item.id === row.id) === index,
  );
}

function resolveInvoiceLabel(row: InputBillInfo) {
  return row.fphm || row.zzfphm || row.fpdm || row.id;
}

function showCrossPeriodWarning(invalidRows: InputBillInfo[]) {
  const preview = invalidRows
    .slice(0, 5)
    .map((row) => resolveInvoiceLabel(row));
  const previewText =
    preview.length > 0
      ? `${preview.join('、')}${invalidRows.length > preview.length ? ' 等' : ''}`
      : '';

  Modal.warning({
    title: '存在跨期发票，当前不能入账',
    width: 560,
    okText: '我知道了',
    content: h('div', { class: 'space-y-2' }, [
      h(
        'p',
        `本次选中的发票里有 ${invalidRows.length} 张“本期可操作”为“跨期”，系统已阻止继续入账。`,
      ),
      h('p', '请取消勾选跨期发票，或先筛选“本期可操作 = 可操作”后再执行入账。'),
      ...(previewText
        ? [
            h(
              'p',
              { class: 'text-sm text-gray-500' },
              `示例发票号码：${previewText}`,
            ),
          ]
        : []),
    ]),
  });
}

function resolveSelectedRows() {
  const rows = getSelectedRows();
  if (rows.length === 0) {
    message.warning('请至少选择一张发票');
    return null;
  }

  const invalidRows = rows.filter((row) => !isCurrentPeriodOperable(row));
  if (invalidRows.length > 0) {
    showCrossPeriodWarning(invalidRows);
    return null;
  }

  return rows;
}

function handleOpenAccountModal() {
  const rows = resolveSelectedRows();
  if (!rows) {
    return;
  }

  accountModalApi.setData({
    ids: rows.map(({ id }) => id),
  });
  accountModalApi.open();
}

function handleCancelAccount() {
  const rows = resolveSelectedRows();
  if (!rows) {
    return;
  }

  const ids = rows.map(({ id }) => id);
  Modal.confirm({
    title: '确认撤销入账',
    content: `确认撤销选中的 ${ids.length} 张发票吗？`,
    okText: '确认撤销',
    okType: 'danger',
    cancelText: '取消',
    onOk: async () => {
      await billInfoAccount({
        ids,
        rzyt: '06',
      });
      await reloadTable();
    },
  });
}

function handleExport() {
  commonDownloadExcel(
    exportBillInfo,
    '发票入账台账',
    buildQueryParams(tableApi.formApi.form.values),
  );
}

async function handleAccountSuccess() {
  await reloadTable();
}

async function reloadTable() {
  tableApi.grid?.clearCheckboxRow?.();
  tableApi.grid?.clearCheckboxReserve?.();
  await tableApi.query();
}
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="发票入账">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['input:billinfo:export']"
            @click="handleExport"
          >
            导出台账
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            type="primary"
            v-access:code="['input:billinfo:account']"
            @click="handleOpenAccountModal"
          >
            入账
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            v-access:code="['input:billinfo:account']"
            @click="handleCancelAccount"
          >
            撤销入账
          </a-button>
        </Space>
      </template>
    </BasicTable>

    <AccountModal @success="handleAccountSuccess" />
  </Page>
</template>
