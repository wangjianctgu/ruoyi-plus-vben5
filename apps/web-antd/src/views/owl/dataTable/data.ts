import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'tableName',
    label: '表名',
  },
  {
    component: 'Input',
    fieldName: 'tableDes',
    label: '表描述',
  },
  {
    component: 'Input',
    fieldName: 'className',
    label: '类名',
  },
];

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60 },
  {
    title: '表名',
    field: 'tableName',
    width: 180,
    showOverflow: 'tooltip',
  },
  {
    title: '表描述',
    field: 'tableDes',
    width: 200,
    showOverflow: 'tooltip',
  },
  {
    title: '类名',
    field: 'className',
    width: 180,
    showOverflow: 'tooltip',
  },
  {
    title: '排序',
    field: 'sort',
    width: 80,
  },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    resizable: false,
    width: 160,
  },
];