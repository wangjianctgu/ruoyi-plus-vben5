import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'bizNo',
    label: '业务编号',
  },
  {
    component: 'Input',
    fieldName: 'status',
    label: '状态',
  },
];

export const columns: VxeGridProps['columns'] = [
  { field: 'id', title: 'ID', minWidth: 180, showOverflow: true },
  { field: 'bizNo', title: '业务编号', minWidth: 180, showOverflow: true },
  { field: 'status', title: '状态', minWidth: 120, showOverflow: true },
  { field: 'note', title: '备注', minWidth: 240, showOverflow: true },
  { field: 'createTime', title: '创建时间', minWidth: 180, showOverflow: true },
];
