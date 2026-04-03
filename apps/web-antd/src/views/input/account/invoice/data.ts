import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';
import type { InputBillInfo } from '#/api/input/billInfo/model';

import { h } from 'vue';

import { DictEnum } from '@vben/constants';
import { getPopupContainer } from '@vben/utils';

import { Tag } from 'ant-design-vue';

import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';

export const ACCOUNT_PURPOSE_DICT = 'input_rzyt';

/**
 * 是否符合老系统入账列表的本期可操作条件：
 * RZZT 为空 或 YRZSKSSQ 为空 或 YRZSKSSQ = 当前税款所属期(SKSSQ)
 */
export function isCurrentPeriodOperable(
  row: Pick<InputBillInfo, 'rzzt' | 'skssq' | 'yrzskssq'>,
) {
  return !row?.rzzt || !row?.yrzskssq || row.yrzskssq === row.skssq;
}

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'fpdm',
    label: '发票代码',
    componentProps: {
      placeholder: '请输入发票代码',
    },
  },
  {
    component: 'Input',
    fieldName: 'fphm',
    label: '发票号码',
    componentProps: {
      placeholder: '请输入发票号码',
    },
  },
  {
    component: 'Input',
    fieldName: 'xsfmc',
    label: '销方名称',
    componentProps: {
      placeholder: '请输入销方名称',
    },
  },
  {
    component: 'Input',
    fieldName: 'gmfmc',
    label: '购方名称',
    componentProps: {
      placeholder: '请输入购方名称',
    },
  },
  {
    component: 'Input',
    fieldName: 'gmfnsrsbh',
    label: '购方税号',
    componentProps: {
      placeholder: '请输入购方税号',
    },
  },
  {
    component: 'Select',
    fieldName: 'fplx',
    label: '发票类型',
    componentProps: {
      getPopupContainer,
      options: getDictOptions(DictEnum.INPUT_FPLX),
      placeholder: '请选择发票类型',
    },
  },
  {
    component: 'Select',
    fieldName: 'fpzt',
    label: '发票状态',
    componentProps: {
      getPopupContainer,
      options: getDictOptions(DictEnum.INPUT_FPZT),
      placeholder: '请选择发票状态',
    },
  },
  {
    component: 'Select',
    fieldName: 'gxzt',
    label: '勾选状态',
    componentProps: {
      getPopupContainer,
      options: getDictOptions(DictEnum.INPUT_GXZT),
      placeholder: '请选择勾选状态',
    },
  },
  {
    component: 'Select',
    fieldName: 'rzzt',
    label: '入账状态',
    componentProps: {
      getPopupContainer,
      options: getDictOptions(DictEnum.INPUT_RZZT),
      placeholder: '请选择入账状态',
    },
  },
  {
    component: 'Select',
    fieldName: 'ycpzzt',
    label: '异常凭证状态',
    componentProps: {
      getPopupContainer,
      options: getDictOptions(DictEnum.INPUT_YCPZZT),
      placeholder: '请选择异常凭证状态',
    },
  },
  {
    component: 'RangePicker',
    fieldName: 'kprqRange',
    label: '开票日期',
    componentProps: {
      valueFormat: 'YYYY-MM-DD',
      placeholder: ['请选择开始日期', '请选择结束日期'],
      class: 'w-full',
    },
  },
  {
    component: 'Input',
    fieldName: 'skssq',
    label: '税款所属期',
    componentProps: {
      placeholder: '如：202604',
    },
  },
  {
    component: 'Input',
    fieldName: 'yrzskssq',
    label: '已入账所属期',
    componentProps: {
      placeholder: '如：202604',
    },
  },
];

export function buildQueryParams(formValues: Record<string, any>) {
  const params = { ...formValues } as Record<string, any>;

  if (Array.isArray(params.kprqRange) && params.kprqRange.length === 2) {
    params.kprqStart = params.kprqRange[0];
    params.kprqEnd = params.kprqRange[1];
  }

  delete params.kprqRange;

  return params;
}

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 56, fixed: 'left' },
  {
    field: 'fpdm',
    title: '发票代码',
    minWidth: 130,
    showOverflow: true,
    fixed: 'left',
  },
  {
    field: 'fphm',
    title: '发票号码',
    minWidth: 130,
    showOverflow: true,
    fixed: 'left',
  },
  {
    field: 'zzfphm',
    title: '纸票号码',
    minWidth: 130,
    showOverflow: true,
  },
  {
    field: 'fplx',
    title: '发票类型',
    minWidth: 130,
    slots: {
      default: ({ row }) =>
        renderDict(row.fplx, DictEnum.INPUT_FPLX, { fallback: row.fplx }),
    },
  },
  {
    field: 'billsource',
    title: '来源',
    minWidth: 90,
    slots: {
      default: ({ row }) => {
        if (row.billsource === '0')
          return h(Tag, { color: 'blue' }, () => '归集');
        if (row.billsource === '1')
          return h(Tag, { color: 'gold' }, () => '查验');
        return row.billsource || '-';
      },
    },
  },
  {
    field: 'kprq',
    title: '开票日期',
    minWidth: 120,
  },
  {
    field: 'xsfmc',
    title: '销方名称',
    minWidth: 180,
    showOverflow: true,
  },
  {
    field: 'xsfnsrsbh',
    title: '销方税号',
    minWidth: 180,
    showOverflow: true,
  },
  {
    field: 'gmfmc',
    title: '购方名称',
    minWidth: 180,
    showOverflow: true,
  },
  {
    field: 'gmfnsrsbh',
    title: '购方税号',
    minWidth: 180,
    showOverflow: true,
  },
  {
    field: 'je',
    title: '金额',
    minWidth: 120,
    align: 'right',
  },
  {
    field: 'se',
    title: '税额',
    minWidth: 120,
    align: 'right',
  },
  {
    field: 'jshj',
    title: '价税合计',
    minWidth: 120,
    align: 'right',
  },
  {
    field: 'fpzt',
    title: '发票状态',
    minWidth: 110,
    slots: {
      default: ({ row }) =>
        renderDict(row.fpzt, DictEnum.INPUT_FPZT, { fallback: row.fpzt }),
    },
  },
  {
    field: 'gxzt',
    title: '勾选状态',
    minWidth: 110,
    slots: {
      default: ({ row }) =>
        renderDict(row.gxzt, DictEnum.INPUT_GXZT, { fallback: row.gxzt }),
    },
  },
  {
    field: 'rzzt',
    title: '入账状态',
    minWidth: 110,
    slots: {
      default: ({ row }) =>
        renderDict(row.rzzt, DictEnum.INPUT_RZZT, { fallback: row.rzzt }),
    },
  },
  {
    field: 'rzyt',
    title: '入账用途',
    minWidth: 170,
    slots: {
      default: ({ row }) =>
        renderDict(row.rzyt, ACCOUNT_PURPOSE_DICT, {
          fallback: row.rzyt || '-',
        }),
    },
  },
  {
    field: 'rzsj',
    title: '入账时间',
    minWidth: 120,
    showOverflow: true,
  },
  {
    field: 'yrzskssq',
    title: '已入账所属期',
    minWidth: 120,
    showOverflow: true,
  },
  {
    field: 'skssq',
    title: '税款所属期',
    minWidth: 120,
    showOverflow: true,
  },
  {
    field: 'periodScope',
    title: '本期可操作',
    minWidth: 110,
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
    field: 'ycpzzt',
    title: '异常凭证状态',
    minWidth: 130,
    slots: {
      default: ({ row }) =>
        renderDict(row.ycpzzt, DictEnum.INPUT_YCPZZT, { fallback: row.ycpzzt }),
    },
  },
  {
    field: 'rzfailuremsg',
    title: '入账失败原因',
    minWidth: 220,
    showOverflow: true,
  },
  {
    field: 'operateuser',
    title: '处理人',
    minWidth: 100,
    showOverflow: true,
  },
  {
    field: 'operatetime',
    title: '处理时间',
    minWidth: 170,
    showOverflow: true,
  },
];
