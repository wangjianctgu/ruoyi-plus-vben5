import type { VbenFormSchema } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

export const querySchema = (): VbenFormSchema[] => [
  { component: 'Input', fieldName: 'reqserialno', label: '\u9500\u65b9\u7eb3\u7a0e\u4eba\u8bc6\u522b\u53f7' },
  { component: 'Input', fieldName: 'pordName', label: '\u63a5\u53e3\u540d\u79f0' },
  { component: 'Input', fieldName: 'pordMethod', label: '\u63a5\u53e3\u65b9\u6cd5\u540d\u79f0' },
  {
    component: 'DatePicker',
    fieldName: 'operationDate',
    label: '\u64cd\u4f5c\u65e5\u671f',
    componentProps: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD',
      style: { width: '100%' },
    },
  },
];

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60, fixed: 'left' },
  { field: 'reqserialno', title: '\u9500\u65b9\u7eb3\u7a0e\u4eba\u8bc6\u522b\u53f7', minWidth: 180, fixed: 'left' },
  { field: 'pordName', title: '\u63a5\u53e3\u540d\u79f0', minWidth: 150 },
  { field: 'pordMethod', title: '\u63a5\u53e3\u65b9\u6cd5\u540d\u79f0', minWidth: 150 },
  {
    field: 'requestMessage',
    title: '\u8bf7\u6c42\u62a5\u6587',
    minWidth: 200,
    showOverflow: 'tooltip',
  },
  {
    field: 'returnMessage',
    title: '\u8fd4\u56de\u62a5\u6587',
    minWidth: 200,
    showOverflow: 'tooltip',
  },
  {
    field: 'operationDate',
    title: '\u64cd\u4f5c\u65e5\u671f',
    minWidth: 180,
    formatter: ({ cellValue }) => cellValue || '',
  },
  { field: 'remark', title: '\u5907\u6ce8', minWidth: 150, showOverflow: 'tooltip' },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '\u64cd\u4f5c',
    resizable: false,
    width: 'auto',
  },
];

export const viewSchema = (): VbenFormSchema[] => [
  {
    component: 'Divider',
    label: '\u63a5\u53e3\u65e5\u5fd7\u8be6\u60c5',
    fieldName: 'divider1',
    formItemClass: 'col-span-2',
  },
  {
    component: 'Input',
    fieldName: 'reqserialno',
    label: '\u9500\u65b9\u7eb3\u7a0e\u4eba\u8bc6\u522b\u53f7',
    componentProps: { disabled: true },
  },
  {
    component: 'Input',
    fieldName: 'pordName',
    label: '\u63a5\u53e3\u540d\u79f0',
    componentProps: { disabled: true },
  },
  {
    component: 'Input',
    fieldName: 'pordMethod',
    label: '\u63a5\u53e3\u65b9\u6cd5\u540d\u79f0',
    componentProps: { disabled: true },
  },
  {
    component: 'Textarea',
    fieldName: 'requestMessage',
    label: '\u8bf7\u6c42\u62a5\u6587',
    componentProps: { disabled: true, rows: 8 },
    formItemClass: 'col-span-2',
  },
  {
    component: 'Textarea',
    fieldName: 'returnMessage',
    label: '\u8fd4\u56de\u62a5\u6587',
    componentProps: { disabled: true, rows: 8 },
    formItemClass: 'col-span-2',
  },
  {
    component: 'Input',
    fieldName: 'operationDate',
    label: '\u64cd\u4f5c\u65e5\u671f',
    componentProps: { disabled: true },
  },
  {
    component: 'Input',
    fieldName: 'remark',
    label: '\u5907\u6ce8',
    componentProps: { disabled: true },
    formItemClass: 'col-span-2',
  },
];
