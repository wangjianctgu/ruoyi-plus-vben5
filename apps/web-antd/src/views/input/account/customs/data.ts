import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';
import type { InputCustomsPayment } from '#/api/input/customsPayment/model';

import { h } from 'vue';

import { DictEnum } from '@vben/constants';
import { getPopupContainer } from '@vben/utils';

import { Tag } from 'ant-design-vue';

import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';

export const ACCOUNT_PURPOSE_DICT = 'input_rzyt';

export const duplicateLockOptions = [
  { label: '已锁定', value: 'Y' },
  { label: '未锁定', value: 'N' },
];

/**
 * 参考旧查询：未入账数据可操作；已入账数据仅当已入账所属期仍为当前税款所属期时可操作。
 */
export function isCurrentPeriodOperable(
  row: Pick<
    InputCustomsPayment,
    'accountStatus' | 'postedTaxPeriod' | 'taxPeriod'
  >,
) {
  if (row.accountStatus === '10') {
    return false;
  }
  if (row.accountStatus !== '1') {
    return true;
  }
  return (
    !row.postedTaxPeriod ||
    !row.taxPeriod ||
    row.postedTaxPeriod === row.taxPeriod
  );
}

export const querySchema: FormSchemaGetter = () => [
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

function renderDuplicateLock(value?: string) {
  if (value === 'Y') {
    return h(Tag, { color: 'red' }, () => '已锁定');
  }
  if (value === 'N') {
    return h(Tag, { color: 'green' }, () => '未锁定');
  }
  return value || '-';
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
        renderDict(row.checkStatus, DictEnum.INPUT_GXZT, {
          fallback: row.checkStatus || '-',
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
    field: 'noDeductionType',
    minWidth: 120,
    showOverflow: true,
    title: '不抵扣类型',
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
    field: 'periodScope',
    minWidth: 120,
    title: '本期可操作',
    slots: {
      default: ({ row }) => {
        const available = isCurrentPeriodOperable(row);
        return h(Tag, { color: available ? 'green' : 'default' }, () =>
          available ? '可操作' : '跨期',
        );
      },
    },
  },
  {
    field: 'accountResult',
    minWidth: 120,
    showOverflow: true,
    title: '入账结果',
  },
  {
    field: 'accountFailureMsg',
    minWidth: 220,
    showOverflow: true,
    title: '入账失败原因',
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
