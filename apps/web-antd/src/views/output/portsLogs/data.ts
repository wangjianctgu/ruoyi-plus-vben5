import type { VbenFormSchema } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

/**
 * 查询表单配置
 */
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

/**
 * 表格列配置
 */
export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60, fixed: 'left' },
  {
    field: 'reqserialno',
    title: '销方纳税人识别号',
    minWidth: 180,
    fixed: 'left',
  },
  {
    field: 'pordName',
    title: '接口名称',
    minWidth: 150,
  },
  {
    field: 'pordMethod',
    title: '接口方法名称',
    minWidth: 150,
  },
  {
    field: 'requestMessage',
    title: '请求报文',
    minWidth: 200,
    showOverflow: 'tooltip',
  },
  {
    field: 'returnMessage',
    title: '返回报文',
    minWidth: 200,
    showOverflow: 'tooltip',
  },
  {
    field: 'operationDate',
    title: '操作日期',
    minWidth: 180,
    formatter: ({ cellValue }) => {
      if (!cellValue) return '';
      return cellValue;
    },
  },
  {
    field: 'remark',
    title: '备注',
    minWidth: 150,
    showOverflow: 'tooltip',
  },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    resizable: false,
    width: 'auto',
  },
];

/**
 * 查看表单配置
 */
export const viewSchema = (): VbenFormSchema[] => [
  {
    component: 'Divider',
    label: '接口日志信息',
    fieldName: 'divider1',
    formItemClass: 'col-span-2',
  },
  {
    component: 'Input',
    fieldName: 'reqserialno',
    label: '销方纳税人识别号',
    componentProps: { disabled: true },
  },
  {
    component: 'Input',
    fieldName: 'pordName',
    label: '接口名称',
    componentProps: { disabled: true },
  },
  {
    component: 'Input',
    fieldName: 'pordMethod',
    label: '接口方法名称',
    componentProps: { disabled: true },
  },
  {
    component: 'Textarea',
    fieldName: 'requestMessage',
    label: '请求报文',
    componentProps: { disabled: true, rows: 8 },
    formItemClass: 'col-span-2',
  },
  {
    component: 'Textarea',
    fieldName: 'returnMessage',
    label: '返回报文',
    componentProps: { disabled: true, rows: 8 },
    formItemClass: 'col-span-2',
  },
  {
    component: 'Input',
    fieldName: 'operationDate',
    label: '操作日期',
    componentProps: { disabled: true },
  },
  {
    component: 'Input',
    fieldName: 'remark',
    label: '备注',
    componentProps: { disabled: true },
    formItemClass: 'col-span-2',
  },
];