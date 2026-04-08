import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { getPopupContainer } from '@vben/utils';

type OptionItem = {
  label: string;
  value: string;
};

const billSourceOptions: OptionItem[] = [
  { label: '归集', value: '0' },
  { label: '查验', value: '1' },
];

const billStatusOptions: OptionItem[] = [
  { label: '正常', value: '0' },
  { label: '作废', value: '1' },
];

const chosenStatusOptions: OptionItem[] = [
  { label: '未勾选', value: '0' },
  { label: '已勾选', value: '1' },
  { label: '部分勾选', value: '2' },
];

const entryStatusOptions: OptionItem[] = [
  { label: '未入账', value: '0' },
  { label: '已入账', value: '1' },
  { label: '入账失败', value: '2' },
];

const lockStatusOptions: OptionItem[] = [
  { label: '未锁定', value: '0' },
  { label: '已锁定', value: '1' },
];

const yesNoOptions: OptionItem[] = [
  { label: '否', value: '0' },
  { label: '是', value: '1' },
];

function optionLabel(value?: string, options?: OptionItem[]) {
  if (!value) {
    return '-';
  }
  return options?.find((item) => item.value === value)?.label ?? value;
}

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'fpdm',
    label: '发票代码',
  },
  {
    component: 'Input',
    fieldName: 'fphm',
    label: '发票号码',
  },
  {
    component: 'RangePicker',
    fieldName: 'kprqRange',
    label: '开票日期',
    componentProps: {
      valueFormat: 'YYYYMMDD',
    },
  },
  {
    component: 'Select',
    fieldName: 'billsource',
    label: '来源',
    componentProps: {
      allowClear: true,
      getPopupContainer,
      options: billSourceOptions,
    },
  },
  {
    component: 'Select',
    fieldName: 'fpzt',
    label: '发票状态',
    componentProps: {
      allowClear: true,
      getPopupContainer,
      options: billStatusOptions,
    },
  },
  {
    component: 'Input',
    fieldName: 'xsfnsrsbh',
    label: '销售方纳税人识别号',
  },
  {
    component: 'Input',
    fieldName: 'xsfmc',
    label: '销售方纳税人名称',
  },
  {
    component: 'Input',
    fieldName: 'gmfnsrsbh',
    label: '购买方纳税人识别号',
  },
  {
    component: 'Input',
    fieldName: 'gmfmc',
    label: '购买方纳税人名称',
  },
  {
    component: 'Select',
    fieldName: 'gxzt',
    label: '勾选状态',
    componentProps: {
      allowClear: true,
      getPopupContainer,
      options: chosenStatusOptions,
    },
  },
  {
    component: 'Select',
    fieldName: 'rzzt',
    label: '入账状态',
    componentProps: {
      allowClear: true,
      getPopupContainer,
      options: entryStatusOptions,
    },
  },
  {
    component: 'Select',
    fieldName: 'cyjg',
    label: '查验结果',
    componentProps: {
      allowClear: true,
      getPopupContainer,
      options: [
        { label: '查验成功', value: '1' },
        { label: '查验失败', value: '2' },
        { label: '未查验', value: '3' },
      ],
    },
  },
  {
    component: 'Input',
    fieldName: 'skssq',
    label: '税款所属期',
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
  { type: 'checkbox', width: 56 },
  {
    field: 'id',
    minWidth: 220,
    showOverflow: true,
    title: 'ID',
  },
  {
    field: 'billsource',
    minWidth: 100,
    title: '来源',
    slots: {
      default: ({ row }) => optionLabel(row.billsource, billSourceOptions),
    },
  },
  {
    field: 'fpdm',
    minWidth: 140,
    showOverflow: true,
    title: '发票代码',
  },
  {
    field: 'fphm',
    minWidth: 140,
    showOverflow: true,
    title: '发票号码',
  },
  {
    field: 'zzfphm',
    minWidth: 140,
    showOverflow: true,
    title: '纸质发票号码',
  },
  {
    field: 'kprq',
    minWidth: 120,
    showOverflow: true,
    title: '开票日期',
  },
  {
    field: 'xsfnsrsbh',
    minWidth: 180,
    showOverflow: true,
    title: '销售方纳税人识别号',
  },
  {
    field: 'xsfmc',
    minWidth: 180,
    showOverflow: true,
    title: '销售方纳税人名称',
  },
  {
    field: 'gmfnsrsbh',
    minWidth: 180,
    showOverflow: true,
    title: '购买方纳税人识别号',
  },
  {
    field: 'gmfmc',
    minWidth: 180,
    showOverflow: true,
    title: '购买方纳税人名称',
  },
  {
    field: 'fpztbz',
    minWidth: 120,
    showOverflow: true,
    title: '发票状态标识',
  },
  {
    field: 'je',
    minWidth: 120,
    title: '金额',
  },
  {
    field: 'se',
    minWidth: 120,
    title: '税额',
  },
  {
    field: 'slv',
    minWidth: 100,
    title: '税率',
  },
  {
    field: 'jshj',
    minWidth: 120,
    title: '价税合计',
  },
  {
    field: 'fplx',
    minWidth: 140,
    showOverflow: true,
    title: '发票类型',
  },
  {
    field: 'fpzt',
    minWidth: 100,
    title: '发票状态',
    slots: {
      default: ({ row }) => optionLabel(row.fpzt, billStatusOptions),
    },
  },
  {
    field: 'rzsj',
    minWidth: 150,
    showOverflow: true,
    title: '入账时间',
  },
  {
    field: 'rzzt',
    minWidth: 100,
    title: '入账状态',
    slots: {
      default: ({ row }) => optionLabel(row.rzzt, entryStatusOptions),
    },
  },
  {
    field: 'rzjg',
    minWidth: 100,
    title: '入账结果',
    slots: {
      default: ({ row }) => optionLabel(row.rzjg, yesNoOptions),
    },
  },
  {
    field: 'rzyt',
    minWidth: 100,
    showOverflow: true,
    title: '入账用途',
  },
  {
    field: 'gxsj',
    minWidth: 150,
    showOverflow: true,
    title: '勾选时间',
  },
  {
    field: 'gxjg',
    minWidth: 100,
    title: '勾选结果',
    slots: {
      default: ({ row }) => optionLabel(row.gxjg, chosenStatusOptions),
    },
  },
  {
    field: 'gxzt',
    minWidth: 120,
    title: '勾选状态',
    slots: {
      default: ({ row }) => optionLabel(row.gxzt, chosenStatusOptions),
    },
  },
  {
    field: 'ycpzzt',
    minWidth: 120,
    title: '异常凭证状态',
    slots: {
      default: ({ row }) => optionLabel(row.ycpzzt, yesNoOptions),
    },
  },
  {
    field: 'hzsdbs',
    minWidth: 120,
    showOverflow: true,
    title: '红字锁定标识',
  },
  {
    field: 'bgrq',
    minWidth: 150,
    showOverflow: true,
    title: '变更日期',
  },
  {
    field: 'fpyt',
    minWidth: 100,
    showOverflow: true,
    title: '发票用途',
  },
  {
    field: 'jym',
    minWidth: 120,
    showOverflow: true,
    title: '校验码',
  },
  {
    field: 'zzsyhyt',
    minWidth: 150,
    showOverflow: true,
    title: '增值税优惠用途',
  },
  {
    field: 'cpyycbs',
    minWidth: 150,
    showOverflow: true,
    title: '成品油异常标识',
  },
  {
    field: 'skssq',
    minWidth: 120,
    showOverflow: true,
    title: '税款所属期',
  },
  {
    field: 'sdzt',
    minWidth: 100,
    title: '锁定状态',
    slots: {
      default: ({ row }) => optionLabel(row.sdzt, lockStatusOptions),
    },
  },
  {
    field: 'cyjg',
    minWidth: 100,
    title: '查验结果',
    slots: {
      default: ({ row }) => optionLabel(row.cyjg, [
        { label: '查验成功', value: '1' },
        { label: '查验失败', value: '2' },
        { label: '未查验', value: '3' },
      ]),
    },
  },
  {
    field: 'kpr',
    minWidth: 100,
    showOverflow: true,
    title: '开票人',
  },
  {
    field: 'yrzskssq',
    minWidth: 150,
    showOverflow: true,
    title: '已入账税款所属期',
  },
  {
    field: 'bdklx',
    minWidth: 120,
    showOverflow: true,
    title: '不抵扣类型',
  },
  {
    field: 'bdkyy',
    minWidth: 150,
    showOverflow: true,
    title: '不抵扣原因',
  },
  {
    field: 'operateuser',
    minWidth: 100,
    showOverflow: true,
    title: '处理人',
  },
  {
    field: 'operatetime',
    minWidth: 150,
    showOverflow: true,
    title: '处理时间',
  },
];