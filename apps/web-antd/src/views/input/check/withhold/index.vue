<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { InputWithholdingPayment } from '#/api/input/withholdPayment/model';

import { h } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';

import { message, Modal, Space } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  withholdPaymentCheck,
  withholdPaymentList,
} from '#/api/input/withholdPayment';

import {
  buildQueryParams,
  CHECK_STATUS_PROCESSING,
  CHECK_TYPE_CANCEL_DEDUCT,
  CHECK_TYPE_CANCEL_NO_DEDUCT,
  CHECK_TYPE_DEDUCT,
  CHECK_TYPE_NO_DEDUCT,
  columns,
  isEffectivelyChecked,
  isEffectivelyDeductionChecked,
  isEffectivelyNoDeductionChecked,
  querySchema,
} from './data';
import ImportCheckModalComponent from './import-check-modal.vue';
import NoDeductionModalComponent from './no-deduction-modal.vue';

type CheckAction =
  | typeof CHECK_TYPE_CANCEL_DEDUCT
  | typeof CHECK_TYPE_CANCEL_NO_DEDUCT
  | typeof CHECK_TYPE_DEDUCT
  | typeof CHECK_TYPE_NO_DEDUCT;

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
          ...buildQueryParams(formValues),
        });
      },
    },
  },
  rowConfig: {
    keyField: 'id',
  },
  id: 'input-withhold-payment-check-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

const [ImportCheckModal, importCheckModalApi] = useVbenModal({
  connectedComponent: ImportCheckModalComponent,
});

const [NoDeductionModal, noDeductionModalApi] = useVbenModal({
  connectedComponent: NoDeductionModalComponent,
});

function getSelectedRows() {
  const currentRows =
    ((tableApi.grid?.getCheckboxRecords?.() ||
      []) as InputWithholdingPayment[]) ?? [];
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

function resolveSelectedRows(action: CheckAction) {
  const rows = getSelectedRows();
  if (rows.length === 0) {
    message.warning('请至少选择一张代扣代缴完税凭证');
    return null;
  }

  const processingRows = rows.filter(
    (row) => row.checkStatus === CHECK_STATUS_PROCESSING,
  );
  if (processingRows.length > 0) {
    showRowsWarning(
      '存在税局处理中记录，当前不能操作',
      `本次选中的凭证里有 ${processingRows.length} 张仍在税局处理中，请稍后刷新结果后再试。`,
      processingRows,
    );
    return null;
  }

  if ([CHECK_TYPE_DEDUCT, CHECK_TYPE_NO_DEDUCT].includes(action)) {
    const checkedRows = rows.filter((row) => isEffectivelyChecked(row));
    if (checkedRows.length > 0) {
      showRowsWarning(
        '存在已勾选凭证',
        `本次选中的凭证里有 ${checkedRows.length} 张已完成勾选，不能重复提交勾选。`,
        checkedRows,
      );
      return null;
    }
  }

  if (action === CHECK_TYPE_CANCEL_DEDUCT) {
    const invalidRows = rows.filter(
      (row) => !isEffectivelyDeductionChecked(row),
    );
    if (invalidRows.length > 0) {
      showRowsWarning(
        '存在非已抵扣勾选凭证',
        `本次选中的凭证里有 ${invalidRows.length} 张不是“已抵扣勾选”状态，不能执行撤销抵扣。`,
        invalidRows,
      );
      return null;
    }
  }

  if (action === CHECK_TYPE_CANCEL_NO_DEDUCT) {
    const invalidRows = rows.filter(
      (row) => !isEffectivelyNoDeductionChecked(row),
    );
    if (invalidRows.length > 0) {
      showRowsWarning(
        '存在非已不抵扣勾选凭证',
        `本次选中的凭证里有 ${invalidRows.length} 张不是“已不抵扣勾选”状态，不能执行撤销不抵扣。`,
        invalidRows,
      );
      return null;
    }
  }

  return rows;
}

function actionLabel(action: CheckAction) {
  switch (action) {
    case CHECK_TYPE_CANCEL_DEDUCT: {
      return '撤销抵扣';
    }
    case CHECK_TYPE_CANCEL_NO_DEDUCT: {
      return '撤销不抵扣';
    }
    case CHECK_TYPE_DEDUCT: {
      return '申请抵扣';
    }
    case CHECK_TYPE_NO_DEDUCT: {
      return '申请不抵扣';
    }
    default: {
      return '勾选';
    }
  }
}

async function submitCheck(
  rows: InputWithholdingPayment[],
  action: CheckAction,
) {
  await withholdPaymentCheck({
    ids: rows.map(({ id }) => id),
    gxlxDm: action,
  });
  await reloadTable();
}

function confirmCheck(action: CheckAction) {
  const rows = resolveSelectedRows(action);
  if (!rows) {
    return;
  }

  const label = actionLabel(action);
  Modal.confirm({
    cancelText: '取消',
    content: `确认对选中的 ${rows.length} 张代扣代缴完税凭证执行“${label}”吗？`,
    okText: '确认',
    onOk: async () => {
      await submitCheck(rows, action);
    },
    title: `确认${label}`,
  });
}

function handleApplyDeduction() {
  confirmCheck(CHECK_TYPE_DEDUCT);
}

function handleCancelDeduction() {
  confirmCheck(CHECK_TYPE_CANCEL_DEDUCT);
}

function handleCancelNoDeduction() {
  confirmCheck(CHECK_TYPE_CANCEL_NO_DEDUCT);
}

function handleApplyNoDeduction() {
  const rows = resolveSelectedRows(CHECK_TYPE_NO_DEDUCT);
  if (!rows) {
    return;
  }

  noDeductionModalApi.setData({
    ids: rows.map(({ id }) => id),
  });
  noDeductionModalApi.open();
}

function handleImportCheck() {
  importCheckModalApi.open();
}

async function handleImportSuccess() {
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
    <BasicTable table-title="代扣代缴勾选">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['input:withholdPayment:import']"
            @click="handleImportCheck"
          >
            导入勾选
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            class="text-green-600"
            v-access:code="['input:withholdPayment:check']"
            @click="handleCancelNoDeduction"
          >
            撤销不抵扣
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            class="text-green-600"
            v-access:code="['input:withholdPayment:check']"
            @click="handleCancelDeduction"
          >
            撤销抵扣
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            type="primary"
            v-access:code="['input:withholdPayment:check']"
            @click="handleApplyDeduction"
          >
            申请抵扣
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            type="primary"
            v-access:code="['input:withholdPayment:check']"
            @click="handleApplyNoDeduction"
          >
            申请不抵扣
          </a-button>
        </Space>
      </template>
    </BasicTable>

    <ImportCheckModal @success="handleImportSuccess" />
    <NoDeductionModal @success="handleImportSuccess" />
  </Page>
</template>
