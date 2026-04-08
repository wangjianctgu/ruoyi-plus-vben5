<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { InputWithholdingPayment } from '#/api/input/withholdPayment/model';

import { h } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';

import { message, Modal, Space } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  withholdPaymentAccount,
  withholdPaymentList,
} from '#/api/input/withholdPayment';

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
    labelWidth: 120,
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
        return await withholdPaymentList({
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
  id: 'input-withhold-payment-account-index',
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
    ((tableApi.grid?.getCheckboxRecords?.() || []) as InputWithholdingPayment[]) ??
    [];
  const reserveRows =
    ((tableApi.grid?.getCheckboxReserveRecords?.() ||
      []) as InputWithholdingPayment[]) ?? [];

  return [...currentRows, ...reserveRows].filter(
    (row, index, rows) =>
      rows.findIndex((item) => item.id === row.id) === index,
  );
}

function resolvePaymentLabel(row: InputWithholdingPayment) {
  return row.withholdingVoucherNo || row.id;
}

function previewRows(rows: InputWithholdingPayment[]) {
  const preview = rows.slice(0, 5).map((row) => resolvePaymentLabel(row));
  return preview.length > 0
    ? `${preview.join('、')}${rows.length > preview.length ? ' 等' : ''}`
    : '';
}

function showRowsWarning(
  title: string,
  description: string,
  rows: InputWithholdingPayment[],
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
              `示例完税凭证号：${previewText}`,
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
    message.warning('请至少选择一张代扣代缴完税凭证');
    return null;
  }

  const processingRows = rows.filter((row) => row.accountStatus === '10');
  if (processingRows.length > 0) {
    showRowsWarning(
      '存在税局处理中记录，当前不能操作',
      `本次选中的凭证里有 ${processingRows.length} 张仍在税局处理中，请稍后刷新结果后再试。`,
      processingRows,
    );
    return null;
  }

  const periodInvalidRows = rows.filter((row) => !isCurrentPeriodOperable(row));
  if (periodInvalidRows.length > 0) {
    showRowsWarning(
      '存在跨期凭证，当前不能操作',
      `本次选中的凭证里有 ${periodInvalidRows.length} 张不属于当前可操作范围，系统已阻止继续处理。`,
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
      action === 'account' ? '存在已入账凭证' : '存在未入账凭证',
      action === 'account'
        ? `本次选中的凭证里有 ${statusInvalidRows.length} 张已经入账，不能重复入账。`
        : `本次选中的凭证里有 ${statusInvalidRows.length} 张尚未入账，不能撤销入账。`,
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
    content: `确认撤销选中的 ${ids.length} 张代扣代缴完税凭证入账记录吗？`,
    okText: '确认撤销',
    okType: 'danger',
    onOk: async () => {
      await withholdPaymentAccount({
        ids,
        rzyt: '06',
      });
      await reloadTable();
    },
    title: '确认撤销入账',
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
    <BasicTable table-title="代扣代缴入账">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['input:withholdPayment:import']"
            @click="handleImportAccount"
          >
            导入入账
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            type="primary"
            v-access:code="['input:withholdPayment:account']"
            @click="handleOpenAccountModal"
          >
            入账
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            v-access:code="['input:withholdPayment:account']"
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
