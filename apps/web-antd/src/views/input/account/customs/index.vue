<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { InputCustomsPayment } from '#/api/input/customsPayment/model';

import { h } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';

import { message, Modal, Space } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  customsPaymentAccount,
  customsPaymentList,
  exportCustomsPayment,
} from '#/api/input/customsPayment';
import { commonDownloadExcel } from '#/utils/file/download';

import AccountModalComponent from './account-modal.vue';
import {
  buildQueryParams,
  columns,
  isCurrentPeriodOperable,
  querySchema,
} from './data';
import ImportAccountModalComponent from './import-account-modal.vue';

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
        return await customsPaymentList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          accountPageOnly: true,
          ...buildQueryParams(formValues),
        });
      },
    },
  },
  rowConfig: {
    keyField: 'id',
  },
  id: 'input-customs-payment-account-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

const [AccountModal, accountModalApi] = useVbenModal({
  connectedComponent: AccountModalComponent,
});

const [ImportAccountModal, importAccountModalApi] = useVbenModal({
  connectedComponent: ImportAccountModalComponent,
});

function getSelectedRows() {
  const currentRows =
    ((tableApi.grid?.getCheckboxRecords?.() || []) as InputCustomsPayment[]) ??
    [];
  const reserveRows =
    ((tableApi.grid?.getCheckboxReserveRecords?.() ||
      []) as InputCustomsPayment[]) ?? [];

  return [...currentRows, ...reserveRows].filter(
    (row, index, rows) =>
      rows.findIndex((item) => item.id === row.id) === index,
  );
}

function resolvePaymentLabel(row: InputCustomsPayment) {
  return row.customsPaymentNo || row.id;
}

function previewRows(rows: InputCustomsPayment[]) {
  const preview = rows.slice(0, 5).map((row) => resolvePaymentLabel(row));
  return preview.length > 0
    ? `${preview.join('、')}${rows.length > preview.length ? ' 等' : ''}`
    : '';
}

function showRowsWarning(
  title: string,
  description: string,
  rows: InputCustomsPayment[],
) {
  const previewText = previewRows(rows);
  Modal.warning({
    content: h('div', { class: 'space-y-2' }, [
      h('p', description),
      ...(previewText
        ? [
            h(
              'p',
              { class: 'text-sm text-gray-500' },
              `示例缴款书号码：${previewText}`,
            ),
          ]
        : []),
    ]),
    okText: '我知道了',
    title,
    width: 560,
  });
}

function resolveSelectedRows(action: 'account' | 'cancel') {
  const rows = getSelectedRows();
  if (rows.length === 0) {
    message.warning('请至少选择一张海关缴款书');
    return null;
  }

  const periodInvalidRows = rows.filter((row) => !isCurrentPeriodOperable(row));
  if (periodInvalidRows.length > 0) {
    showRowsWarning(
      '存在跨期缴款书，当前不能操作',
      `本次选中的缴款书里有 ${periodInvalidRows.length} 张不属于当前可操作范围，系统已阻止继续处理。`,
      periodInvalidRows,
    );
    return null;
  }

  const statusInvalidRows =
    action === 'account'
      ? rows.filter((row) => row.accountStatus === '1')
      : rows.filter((row) => row.accountStatus !== '1');
  if (statusInvalidRows.length > 0) {
    showRowsWarning(
      action === 'account' ? '存在已入账缴款书' : '存在未入账缴款书',
      action === 'account'
        ? `本次选中的缴款书里有 ${statusInvalidRows.length} 张已经入账，不能重复入账。`
        : `本次选中的缴款书里有 ${statusInvalidRows.length} 张尚未入账，不能撤销入账。`,
      statusInvalidRows,
    );
    return null;
  }

  return rows;
}

function handleOpenAccountModal() {
  const rows = resolveSelectedRows('account');
  if (!rows) {
    return;
  }

  accountModalApi.setData({
    ids: rows.map(({ id }) => id),
  });
  accountModalApi.open();
}

function handleCancelAccount() {
  const rows = resolveSelectedRows('cancel');
  if (!rows) {
    return;
  }

  const ids = rows.map(({ id }) => id);
  Modal.confirm({
    cancelText: '取消',
    content: `确认撤销选中的 ${ids.length} 张海关缴款书入账记录吗？`,
    okText: '确认撤销',
    okType: 'danger',
    onOk: async () => {
      await customsPaymentAccount({
        ids,
        rzyt: '06',
      });
      await reloadTable();
    },
    title: '确认撤销入账',
  });
}

function handleExport() {
  commonDownloadExcel(exportCustomsPayment, '海关缴款书入账记录', {
    accountPageOnly: true,
    ...buildQueryParams(tableApi.formApi.form.values),
  });
}

function handleImportAccount() {
  importAccountModalApi.open();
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
    <BasicTable table-title="海关缴款书入账">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['input:customs:payment:export']"
            @click="handleExport"
          >
            导出记录
          </a-button>
          <a-button
            v-access:code="['input:customs:payment:import']"
            @click="handleImportAccount"
          >
            导入入账
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            type="primary"
            v-access:code="['input:customs:payment:account']"
            @click="handleOpenAccountModal"
          >
            入账
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            v-access:code="['input:customs:payment:account']"
            @click="handleCancelAccount"
          >
            撤销入账
          </a-button>
        </Space>
      </template>
    </BasicTable>

    <AccountModal @success="handleAccountSuccess" />
    <ImportAccountModal @success="handleAccountSuccess" />
  </Page>
</template>
