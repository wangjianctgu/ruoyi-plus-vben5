import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { DictEnum } from '@vben/constants';
import { getPopupContainer } from '@vben/utils';

import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'orderNo',
    label: '报销单号',
    componentProps: {
      placeholder: '请输入报销单号',
    },
  },
  {
    component: 'Input',
    fieldName: 'invoiceCode',
    label: '发票代码',
    componentProps: {
      placeholder: '请输入发票代码',
    },
  },
  {
    component: 'Input',
    fieldName: 'invoiceNo',
    label: '发票号码',
    componentProps: {
      placeholder: '请输入发票号码',
    },
  },
  {
    component: 'Select',
    fieldName: 'checkweightResult',
    label: '验重结果',
    componentProps: {
      allowClear: true,
      getPopupContainer,
      options: getDictOptions(DictEnum.INPUT_CHECKWEIGHTRESULT),
      placeholder: '请选择验重结果',
    },
  },
  {
    component: 'Input',
    fieldName: 'matchedInvoiceCode',
    label: '标准发票代码',
    componentProps: {
      placeholder: '请输入标准发票代码',
    },
  },
  {
    component: 'Input',
    fieldName: 'matchedInvoiceNo',
    label: '标准发票号码',
    componentProps: {
      placeholder: '请输入标准发票号码',
    },
  },
  {
    component: 'Input',
    fieldName: 'sourceBillId',
    label: '关联发票ID',
    componentProps: {
      placeholder: '请输入关联发票ID',
    },
  },
  {
    component: 'Input',
    fieldName: 'batchId',
    label: '导入批次号',
    componentProps: {
      placeholder: '请输入导入批次号',
    },
  },
  {
    component: 'RangePicker',
    fieldName: 'importDateRange',
    label: '导入日期',
    componentProps: {
      class: 'w-full',
      placeholder: ['请选择开始日期', '请选择结束日期'],
      valueFormat: 'YYYY-MM-DD',
    },
  },
];

export function buildQueryParams(formValues: Record<string, any>) {
  const params = { ...formValues } as Record<string, any>;

  if (
    Array.isArray(params.importDateRange) &&
    params.importDateRange.length === 2
  ) {
    params.importDateStart = params.importDateRange[0];
    params.importDateEnd = params.importDateRange[1];
  }

  delete params.importDateRange;

  for (const [key, value] of Object.entries(params)) {
    if (typeof value === 'string') {
      params[key] = value.trim();
    }
  }

  return params;
}

export const columns: VxeGridProps['columns'] = [
  {
    field: 'orderNo',
    fixed: 'left',
    minWidth: 180,
    showOverflow: true,
    title: '报销单号',
  },
  {
    field: 'invoiceCode',
    minWidth: 140,
    showOverflow: true,
    title: '发票代码',
  },
  {
    field: 'invoiceNo',
    minWidth: 140,
    showOverflow: true,
    title: '发票号码',
  },
  {
    align: 'right',
    field: 'amount',
    minWidth: 120,
    title: '报销金额',
  },
  {
    field: 'checkweightResult',
    minWidth: 110,
    slots: {
      default: ({ row }) =>
        renderDict(row.checkweightResult, DictEnum.INPUT_CHECKWEIGHTRESULT, {
          fallback: row.checkweightResult,
        }),
    },
    title: '验重结果',
  },
  {
    field: 'matchedInvoiceCode',
    minWidth: 150,
    showOverflow: true,
    title: '标准发票代码',
  },
  {
    field: 'matchedInvoiceNo',
    minWidth: 150,
    showOverflow: true,
    title: '标准发票号码',
  },
  {
    field: 'sourceBillId',
    minWidth: 180,
    showOverflow: true,
    title: '关联发票ID',
  },
  {
    field: 'batchId',
    minWidth: 180,
    showOverflow: true,
    title: '导入批次号',
  },
  {
    field: 'importDate',
    minWidth: 120,
    title: '导入日期',
  },
  {
    field: 'createTime',
    minWidth: 180,
    title: '创建时间',
  },
  {
    field: 'action',
    fixed: 'right',
    minWidth: 140,
    slots: {
      default: 'action',
    },
    title: '操作',
  },
];
