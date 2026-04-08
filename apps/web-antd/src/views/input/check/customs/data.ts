import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';
import type { InputCustomsPayment } from '#/api/input/customsPayment/model';

import { h } from 'vue';

import { DictEnum } from '@vben/constants';
import { getPopupContainer } from '@vben/utils';

import { Tag } from 'ant-design-vue';

import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';

export const CHECK_TYPE_DEDUCT = '01';
export const CHECK_TYPE_CANCEL_DEDUCT = '02';
export const CHECK_TYPE_NO_DEDUCT = '03';
export const CHECK_TYPE_CANCEL_NO_DEDUCT = '04';

export const CHECK_STATUS_UNCHECKED = '1';
export const CHECK_STATUS_PROCESSING = '10';
export const CHECK_STATUS_DEDUCTED = '2';
export const CHECK_STATUS_NO_DEDUCTED = '3';

export const NO_DEDUCTION_TYPE_DICT = 'input_bdklx';
export const ACCOUNT_PURPOSE_DICT = 'input_rzyt';

export const duplicateLockOptions = [
  { label: '已锁定', value: 'Y' },
  { label: '未锁定', value: 'N' },
];

const CHECK_RESULT_LABELS: Record<string, string> = {
  [CHECK_TYPE_DEDUCT]: '抵扣勾选',
  [CHECK_TYPE_CANCEL_DEDUCT]: '撤销抵扣勾选',
  [CHECK_TYPE_NO_DEDUCT]: '不抵扣勾选',
  [CHECK_TYPE_CANCEL_NO_DEDUCT]: '撤销不抵扣勾选',
};

type CheckStatusRow = Pick<
  InputCustomsPayment,
  'checkResult' | 'checkStatus' | 'noDeductionType'
>;

export function isLegacyNoDeductionChecked(row: CheckStatusRow) {
  return (
    row.checkStatus === CHECK_STATUS_UNCHECKED &&
    row.checkResult === CHECK_TYPE_NO_DEDUCT &&
    !!row.noDeductionType
  );
}

export function isLegacyDeductionChecked(row: CheckStatusRow) {
  return (
    row.checkStatus === CHECK_STATUS_UNCHECKED &&
    row.checkResult === CHECK_TYPE_DEDUCT &&
    !row.noDeductionType
  );
}

export function isEffectivelyDeductionChecked(row: CheckStatusRow) {
  return (
    row.checkStatus === CHECK_STATUS_DEDUCTED || isLegacyDeductionChecked(row)
  );
}

export function isEffectivelyNoDeductionChecked(row: CheckStatusRow) {
  return (
    row.checkStatus === CHECK_STATUS_NO_DEDUCTED ||
    isLegacyNoDeductionChecked(row)
  );
}

export function isEffectivelyChecked(row: CheckStatusRow) {
  return (
    isEffectivelyDeductionChecked(row) || isEffectivelyNoDeductionChecked(row)
  );
}

export function resolveDisplayCheckStatus(row: CheckStatusRow) {
  if (isLegacyDeductionChecked(row)) {
    return CHECK_STATUS_DEDUCTED;
  }
  if (isLegacyNoDeductionChecked(row)) {
    return CHECK_STATUS_NO_DEDUCTED;
  }
  return row.checkStatus;
}

export function buildQueryParams(formValues: Record<string, any>) {
  const params = { ...formValues } as Record<string, any>;

  if (
    Array.isArray(params.issueDateRange) &&
    params.issueDateRange.length === 2
  ) {
    params.issueDateStart = params.issueDateRange[0];
    params.issueDateEnd = params.issueDateRange[1];
  }

  delete params.issueDateRange;

  return params;
}

export function querySchema(): ReturnType<FormSchemaGetter> {
  return [
    {
      component: 'Input',
      fieldName: 'customsPaymentNo',
      label: '缴款书号码',
      componentProps: {
        placeholder: '请输入海关缴款书号码',
      },
    },
    {
      component: 'Input',
      fieldName: 'payerName',
      label: '缴款单位名称',
      componentProps: {
        placeholder: '请输入缴款单位名称',
      },
    },
    {
      component: 'Input',
      fieldName: 'payerTaxNo',
      label: '缴款单位税号',
      componentProps: {
        placeholder: '请输入缴款单位税号',
      },
    },
    {
      component: 'Select',
      fieldName: 'checkStatus',
      label: '勾选状态',
      componentProps: {
        getPopupContainer,
        options: getDictOptions(DictEnum.INPUT_GXZT),
        placeholder: '请选择勾选状态',
      },
    },
    {
      component: 'Select',
      fieldName: 'noDeductionType',
      label: '不抵扣类型',
      componentProps: {
        getPopupContainer,
        options: getDictOptions(NO_DEDUCTION_TYPE_DICT),
        placeholder: '请选择不抵扣类型',
      },
    },
    {
      component: 'Select',
      fieldName: 'accountStatus',
      label: '入账状态',
      componentProps: {
        getPopupContainer,
        options: getDictOptions(DictEnum.INPUT_RZZT),
        placeholder: '请选择入账状态',
      },
    },
    {
      component: 'Select',
      fieldName: 'accountPurpose',
      label: '入账用途',
      componentProps: {
        getPopupContainer,
        options: getDictOptions(ACCOUNT_PURPOSE_DICT),
        placeholder: '请选择入账用途',
      },
    },
    {
      component: 'RangePicker',
      fieldName: 'issueDateRange',
      label: '填发日期',
      componentProps: {
        class: 'w-full',
        placeholder: ['请选择开始日期', '请选择结束日期'],
        valueFormat: 'YYYYMMDD',
      },
    },
    {
      component: 'Input',
      fieldName: 'taxPeriod',
      label: '税款所属期',
      componentProps: {
        placeholder: '如：202604',
      },
    },
    {
      component: 'Input',
      fieldName: 'postedTaxPeriod',
      label: '已入账所属期',
      componentProps: {
        placeholder: '如：202604',
      },
    },
    {
      component: 'Select',
      fieldName: 'duplicateLockFlag',
      label: '重号锁定',
      componentProps: {
        getPopupContainer,
        options: duplicateLockOptions,
        placeholder: '请选择锁定状态',
      },
    },
  ];
}

function renderDuplicateLock(value?: string) {
  if (value === 'Y') {
    return h(Tag, { color: 'red' }, () => '已锁定');
  }
  if (value === 'N') {
    return h(Tag, { color: 'green' }, () => '未锁定');
  }
  return value || '-';
}

function renderCheckResult(value?: string) {
  return CHECK_RESULT_LABELS[value ?? ''] ?? value ?? '-';
}

export const columns: VxeGridProps['columns'] = [
  { fixed: 'left', type: 'checkbox', width: 56 },
  {
    field: 'customsPaymentNo',
    fixed: 'left',
    minWidth: 190,
    showOverflow: true,
    title: '海关缴款书号码',
  },
  {
    field: 'issueDate',
    minWidth: 120,
    title: '填发日期',
  },
  {
    align: 'right',
    field: 'taxAmount',
    minWidth: 120,
    title: '税款金额',
  },
  {
    field: 'payerName',
    minWidth: 200,
    showOverflow: true,
    title: '缴款单位名称',
  },
  {
    field: 'payerTaxNo',
    minWidth: 180,
    showOverflow: true,
    title: '缴款单位税号',
  },
  {
    field: 'duplicateLockFlag',
    minWidth: 110,
    title: '重号锁定',
    slots: {
      default: ({ row }) => renderDuplicateLock(row.duplicateLockFlag),
    },
  },
  {
    field: 'checkStatus',
    minWidth: 120,
    title: '勾选状态',
    slots: {
      default: ({ row }) =>
        renderDict(resolveDisplayCheckStatus(row), DictEnum.INPUT_GXZT, {
          fallback: resolveDisplayCheckStatus(row) || '-',
        }),
    },
  },
  {
    field: 'checkTime',
    minWidth: 160,
    showOverflow: true,
    title: '勾选时间',
  },
  {
    field: 'checkResult',
    minWidth: 150,
    showOverflow: true,
    title: '勾选结果',
    slots: {
      default: ({ row }) => renderCheckResult(row.checkResult),
    },
  },
  {
    field: 'checkFailureMsg',
    minWidth: 220,
    showOverflow: true,
    title: '勾选失败原因',
  },
  {
    field: 'noDeductionType',
    minWidth: 130,
    showOverflow: true,
    title: '不抵扣类型',
    slots: {
      default: ({ row }) =>
        renderDict(row.noDeductionType, NO_DEDUCTION_TYPE_DICT, {
          fallback: row.noDeductionType || '-',
        }),
    },
  },
  {
    field: 'noDeductionReason',
    minWidth: 180,
    showOverflow: true,
    title: '不抵扣原因',
  },
  {
    field: 'taxPeriod',
    minWidth: 120,
    showOverflow: true,
    title: '税款所属期',
  },
  {
    field: 'accountStatus',
    minWidth: 120,
    title: '入账状态',
    slots: {
      default: ({ row }) =>
        renderDict(row.accountStatus, DictEnum.INPUT_RZZT, {
          fallback: row.accountStatus || '未入账',
        }),
    },
  },
  {
    field: 'accountPurpose',
    minWidth: 150,
    title: '入账用途',
    slots: {
      default: ({ row }) =>
        renderDict(row.accountPurpose, ACCOUNT_PURPOSE_DICT, {
          fallback: row.accountPurpose || '-',
        }),
    },
  },
  {
    field: 'accountTime',
    minWidth: 130,
    showOverflow: true,
    title: '入账时间',
  },
  {
    field: 'postedTaxPeriod',
    minWidth: 130,
    showOverflow: true,
    title: '已入账所属期',
  },
  {
    field: 'operateUser',
    minWidth: 110,
    showOverflow: true,
    title: '处理人',
  },
  {
    field: 'operateTime',
    minWidth: 170,
    showOverflow: true,
    title: '处理时间',
  },
];
