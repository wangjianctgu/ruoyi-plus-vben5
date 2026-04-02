import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';
import type { InputRedInvoiceAudit } from '#/api/input/redInvoice/audit/model';

import { getPopupContainer } from '@vben/utils';

type OptionItem = {
  label: string;
  value: string;
};

const lrfsfOptions: OptionItem[] = [
  { label: '销售方', value: '0' },
  { label: '购买方', value: '1' },
];

const datasourceOptions: OptionItem[] = [
  { label: '红字确认单列表', value: '0' },
  { label: '红冲申请', value: '1' },
];

const sfzzfpbzOptions: OptionItem[] = [
  { label: '否', value: '0' },
  { label: '是', value: '1' },
];

const ykjhzfpbzOptions: OptionItem[] = [
  { label: '否', value: '0' },
  { label: '是', value: '1' },
];

const yxbzOptions: OptionItem[] = [
  { label: '无效', value: '0' },
  { label: '有效', value: '1' },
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
    fieldName: 'uuid',
    label: 'UUID',
  },
  {
    component: 'Input',
    fieldName: 'hzfpxxqrdbh',
    label: '红字确认单编号',
  },
  {
    component: 'Input',
    fieldName: 'fpdm',
    label: '蓝字发票代码',
  },
  {
    component: 'Input',
    fieldName: 'fphm',
    label: '蓝字发票号码',
  },
  {
    component: 'Select',
    fieldName: 'lrfsf',
    label: '录入方身份',
    componentProps: {
      allowClear: true,
      getPopupContainer,
      options: lrfsfOptions,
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
    label: '购买方名称',
  },
  {
    component: 'RangePicker',
    fieldName: 'lzkprqRange',
    label: '蓝字开票日期',
    componentProps: {
      valueFormat: 'YYYYMMDD',
    },
  },
  {
    component: 'RangePicker',
    fieldName: 'lrrqRange',
    label: '录入日期',
    componentProps: {
      valueFormat: 'YYYYMMDD',
    },
  },
  {
    component: 'Select',
    fieldName: 'hzqrxxztdm',
    label: '确认状态',
    componentProps: {
      allowClear: true,
      getPopupContainer,
      options: [
        { label: '待确认', value: '0' },
        { label: '已确认', value: '1' },
        { label: '已驳回', value: '2' },
      ],
    },
  },
];

export function buildQueryParams(formValues: Record<string, any>) {
  const params = { ...formValues } as Record<string, any>;

  if (Array.isArray(params.lzkprqRange) && params.lzkprqRange.length === 2) {
    params.kprqStart = params.lzkprqRange[0];
    params.kprqEnd = params.lzkprqRange[1];
  }
  delete params.lzkprqRange;

  if (Array.isArray(params.lrrqRange) && params.lrrqRange.length === 2) {
    params.lrrqStart = params.lrrqRange[0];
    params.lrrqEnd = params.lrrqRange[1];
  }
  delete params.lrrqRange;

  return params;
}

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 56 },
  {
    field: 'uuid',
    minWidth: 200,
    showOverflow: true,
    title: 'UUID',
  },
  {
    field: 'hzfpxxqrdbh',
    minWidth: 180,
    showOverflow: true,
    title: '红字确认单编号',
  },
  {
    field: 'lrfsf',
    minWidth: 100,
    title: '录入方身份',
    slots: {
      default: ({ row }) => optionLabel(row.lrfsf, lrfsfOptions),
    },
  },
  {
    field: 'xsfnsrsbh',
    minWidth: 140,
    showOverflow: true,
    title: '销售方纳税人识别号',
  },
  {
    field: 'xsfmc',
    minWidth: 200,
    showOverflow: true,
    title: '销售方纳税人名称',
  },
  {
    field: 'gmfnsrsbh',
    minWidth: 140,
    showOverflow: true,
    title: '购买方纳税人识别号',
  },
  {
    field: 'gmfmc',
    minWidth: 200,
    showOverflow: true,
    title: '购买方名称',
  },
  {
    field: 'lzfpdm',
    minWidth: 140,
    showOverflow: true,
    title: '蓝字发票代码',
  },
  {
    field: 'lzfphm',
    minWidth: 140,
    showOverflow: true,
    title: '蓝字发票号码',
  },
  {
    field: 'lzfpzzfphm',
    minWidth: 140,
    showOverflow: true,
    title: '蓝字纸质发票号码',
  },
  {
    field: 'lzkprq',
    minWidth: 120,
    showOverflow: true,
    title: '蓝字开票日期',
  },
  {
    field: 'lzhjje',
    minWidth: 120,
    showOverflow: true,
    title: '蓝字合计金额',
    formatter: ({ cellValue }) => cellValue ? `¥${Number(cellValue).toFixed(2)}` : '-',
  },
  {
    field: 'lzhjse',
    minWidth: 120,
    showOverflow: true,
    title: '蓝字合计税额',
    formatter: ({ cellValue }) => cellValue ? `¥${Number(cellValue).toFixed(2)}` : '-',
  },
  {
    field: 'lzfppzdm',
    minWidth: 120,
    showOverflow: true,
    title: '蓝字票种代码',
  },
  {
    field: 'hzcxje',
    minWidth: 120,
    showOverflow: true,
    title: '红字冲销金额',
    formatter: ({ cellValue }) => cellValue ? `¥${Number(cellValue).toFixed(2)}` : '-',
  },
  {
    field: 'hzcxse',
    minWidth: 120,
    showOverflow: true,
    title: '红字冲销税额',
    formatter: ({ cellValue }) => cellValue ? `¥${Number(cellValue).toFixed(2)}` : '-',
  },
  {
    field: 'hzqrdmxsl',
    minWidth: 120,
    showOverflow: true,
    title: '明细数量',
  },
  {
    field: 'chyydm',
    minWidth: 120,
    showOverflow: true,
    title: '冲红原因代码',
  },
  {
    field: 'hzqrxxztdm',
    minWidth: 120,
    showOverflow: true,
    title: '确认状态',
    slots: {
      default: ({ row }) => {
        const statusMap: Record<string, string> = {
          '0': '待确认',
          '1': '已确认',
          '2': '已驳回',
        };
        return statusMap[row.hzqrxxztdm] || row.hzqrxxztdm || '-';
      },
    },
  },
  {
    field: 'qrrq',
    minWidth: 120,
    showOverflow: true,
    title: '确认日期',
  },
  {
    field: 'ykjhzfpbz',
    minWidth: 120,
    title: '已开具红字发票',
    slots: {
      default: ({ row }) => optionLabel(row.ykjhzfpbz, ykjhzfpbzOptions),
    },
  },
  {
    field: 'hzfphm',
    minWidth: 140,
    showOverflow: true,
    title: '红字发票号码',
  },
  {
    field: 'hzkprq',
    minWidth: 120,
    showOverflow: true,
    title: '红字开票日期',
  },
  {
    field: 'yxbz',
    minWidth: 100,
    title: '有效标志',
    slots: {
      default: ({ row }) => optionLabel(row.yxbz, yxbzOptions),
    },
  },
  {
    field: 'lrrq',
    minWidth: 120,
    showOverflow: true,
    title: '录入日期',
  },
  {
    field: 'createTime',
    minWidth: 180,
    showOverflow: true,
    title: '创建时间',
  },
  {
    field: 'updateTime',
    minWidth: 180,
    showOverflow: true,
    title: '更新时间',
  },
  {
    field: 'remark',
    minWidth: 200,
    showOverflow: true,
    title: '备注',
  },
];
