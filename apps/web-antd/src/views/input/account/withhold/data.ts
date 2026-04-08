import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';
import type { InputWithholdingPayment } from '#/api/input/withholdPayment/model';

import { h } from 'vue';

import { DictEnum } from '@vben/constants';
import { getPopupContainer } from '@vben/utils';

import { Tag } from 'ant-design-vue';

import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';

export const ACCOUNT_PURPOSE_DICT = 'input_rzyt';

export function isCurrentPeriodOperable(
  row: Pick<
    InputWithholdingPayment,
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
    fieldName: 'withholdingVoucherNo',
    label: '完税凭证号',
    componentProps: {
      placeholder: '请输入代扣代缴完税凭证号',
    },
  },
  {
    component: 'Input',
    fieldName: 'obligorName',
    label: '扣缴义务人名称',
    componentProps: {
      placeholder: '请输入扣缴义务人名称',
    },
  },
  {
    component: 'Input',
    fieldName: 'obligorTaxNo',
    label: '扣缴义务人税号',
    componentProps: {
      placeholder: '请输入扣缴义务人税号',
    },
  },
  {
    component: 'Input',
    fieldName: 'taxpayerName',
    label: '被扣缴纳税人名称',
    componentProps: {
      placeholder: '请输入被扣缴纳税人名称',
    },
  },
  {
    component: 'Input',
    fieldName: 'taxpayerTaxNo',
    label: '被扣缴纳税人税号',
    componentProps: {
      placeholder: '请输入被扣缴纳税人税号',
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

export const columns: VxeGridProps['columns'] = [
  { fixed: 'left', type: 'checkbox', width: 56 },
  {
    field: 'withholdingVoucherNo',
    fixed: 'left',
    minWidth: 200,
    showOverflow: true,
    title: '代扣代缴完税凭证号',
  },
  {
    field: 'issueDate',
    minWidth: 120,
    title: '填发日期',
  },
  {
    align: 'right',
    field: 'taxableAmount',
    minWidth: 120,
    title: '计税金额',
  },
  {
    align: 'right',
    field: 'paidAmount',
    minWidth: 120,
    title: '实缴金额',
  },
  {
    field: 'obligorName',
    minWidth: 180,
    showOverflow: true,
    title: '扣缴义务人名称',
  },
  {
    field: 'obligorTaxNo',
    minWidth: 180,
    showOverflow: true,
    title: '扣缴义务人税号',
  },
  {
    field: 'taxpayerName',
    minWidth: 180,
    showOverflow: true,
    title: '被扣缴纳税人名称',
  },
  {
    field: 'taxpayerTaxNo',
    minWidth: 180,
    showOverflow: true,
    title: '被扣缴纳税人税号',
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
