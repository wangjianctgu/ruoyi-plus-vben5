import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'listName',
    label: 'SQL列表名称',
  },
  {
    component: 'Input',
    fieldName: 'listDesc',
    label: 'SQL列表描述',
  },
];

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60 },
  {
    title: 'SQL列表ID',
    field: 'listId',
    width: 220,
    showOverflow: 'tooltip',
    visible: false,
  },
  {
    title: 'SQL列表名称',
    field: 'listName',
    width: 180,
    showOverflow: 'tooltip',
  },
  {
    title: 'SQL列表描述',
    field: 'listDesc',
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