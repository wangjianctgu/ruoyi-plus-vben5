import type { VbenFormSchema } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

export const querySchema = (): VbenFormSchema[] => [
  {
    component: 'Input',
    fieldName: 'reqserialno',
    label: '销方纳税人识别号',
  },
  {
    component: 'Input',
    fieldName: 'pordName',
    label: '接口名称',
  },
  {
    component: 'Input',
    fieldName: 'pordMethod',
    label: '接口方法名称',
  },
  {
    component: 'DatePicker',
    fieldName: 'operationDate',
    label: '操作日期',
    componentProps: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD',
      style: { width: '100%' },
    },
  },
];

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60, fixed: 'left' },
  { field: 'reqserialno', title: '销方纳税人识别号', minWidth: 180 },
  { field: 'pordName', title: '接口名称', minWidth: 160 },
  { field: 'pordMethod', title: '接口方法名称', minWidth: 180 },
  { field: 'requestMessage', title: '请求报文', minWidth: 260, showOverflow: 'tooltip' },
  { field: 'returnMessage', title: '返回报文', minWidth: 260, showOverflow: 'tooltip' },
  { field: 'operationDate', title: '操作日期', minWidth: 180 },
  { field: 'createTime', title: '创建时间', minWidth: 180 },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    resizable: false,
    width: 'auto',
  },
];

export const modalSchema = (): VbenFormSchema[] => [
  {
    component: 'InputNumber',
    fieldName: 'logId',
    label: '日志ID',
    rules: 'required',
    componentProps: {
      precision: 0,
      min: 0,
      style: { width: '100%' },
    },
  },
  {
    component: 'Input',
    fieldName: 'reqserialno',
    label: '销方纳税人识别号',
  },
  {
    component: 'Input',
    fieldName: 'pordName',
    label: '接口名称',
  },
  {
    component: 'Input',
    fieldName: 'pordMethod',
    label: '接口方法名称',
  },
  {
    component: 'Textarea',
    fieldName: 'requestMessage',
    label: '请求报文',
    formItemClass: 'col-span-2',
    componentProps: {
      rows: 4,
      maxlength: 4000,
      showCount: true,
    },
  },
  {
    component: 'Textarea',
    fieldName: 'returnMessage',
    label: '返回报文',
    formItemClass: 'col-span-2',
    componentProps: {
      rows: 4,
      maxlength: 4000,
      showCount: true,
    },
  },
  {
    component: 'Input',
    fieldName: 'operationDate',
    label: '操作日期',
  },
  {
    component: 'Input',
    fieldName: 'remark',
    label: '备注',
  },
];
