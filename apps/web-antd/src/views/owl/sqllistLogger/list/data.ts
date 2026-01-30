import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'actionDate',
    label: '执行开始时间',
  },
  {
    component: 'Input',
    fieldName: 'MESSAGE',
    label: '错误信息',
  },
  {
    component: 'Input',
    fieldName: 'sqlResult',
    label: '执行结果',
  },
  {
    component: 'Input',
    fieldName: 'endDate',
    label: '结束时间',
  },
];

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60 },
  {
    title: 'SQL列表ID',
    field: 'listId',
    width: 180,
    showOverflow: 'tooltip',
  },
  {
    title: 'SQL详情ID',
    field: 'sqlId',
    width: 180,
    showOverflow: 'tooltip',
  },
  {
    title: '执行开始时间',
    field: 'actionDate',
    width: 180,
    showOverflow: 'tooltip',
  },
  {
    title: '错误信息',
    field: 'MESSAGE',
    width: 220,
    showOverflow: 'tooltip',
  },
  {
    title: '执行结果',
    field: 'sqlResult',
    width: 150,
    showOverflow: 'tooltip',
  },
  {
    title: '数据日期',
    field: 'DATADATE',
    width: 150,
    showOverflow: 'tooltip',
  },
  {
    title: '结束时间',
    field: 'endDate',
    width: 180,
    showOverflow: 'tooltip',
  },
  {
    title: '备注',
    field: 'remark',
    width: 220,
    showOverflow: 'tooltip',
  },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    resizable: false,
    width: 150,
  },
];