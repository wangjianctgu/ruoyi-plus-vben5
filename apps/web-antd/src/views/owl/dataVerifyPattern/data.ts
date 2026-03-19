import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'verifyPatternNo',
    label: '正则编号',
  },
  {
    component: 'Input',
    fieldName: 'verifyPatternName',
    label: '正则名称',
  },
  {
    component: 'Input',
    fieldName: 'verifyPattern',
    label: '正则规则',
  },
  {
    component: 'Input',
    fieldName: 'verifyPatternMessage',
    label: '正则错误提示',
  },
];

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60 },
  {
    title: '正则编号',
    field: 'verifyPatternNo',
    width: 180,
    showOverflow: 'tooltip',
  },
  {
    title: '正则名称',
    field: 'verifyPatternName',
    width: 200,
    showOverflow: 'tooltip',
  },
  {
    title: '正则规则',
    field: 'verifyPattern',
    width: 300,
    showOverflow: 'tooltip',
  },
  {
    title: '正则错误提示',
    field: 'verifyPatternMessage',
    width: 200,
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