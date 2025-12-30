import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { getPopupContainer } from '@vben/utils';

export const columns: VxeGridProps['columns'] = [
  {
    title: '子系统名称',
    field: 'ssName',
    treeNode: true,
    width: 250,
    align: 'left',
  },
  {
    title: '子系统编码',
    field: 'ssId',
    width: 100,
  },
  {
    title: '内网地址',
    field: 'ssInnerUrl',
    width: 200,
  },
  {
    title: '外网地址',
    field: 'ssOuterUrl',
    width: 200,
  },
  {
    title: '显示顺序',
    field: 'orderNum',
    width: 100,
  },
  {
    title: '备注',
    field: 'remark',
  },
  {
    title: '创建时间',
    field: 'createTime',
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

export const modalSchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    dependencies: {
      show: () => false,
      triggerFields: [''],
    },
    fieldName: 'subId',
  },
  {
    component: 'TreeSelect',
    componentProps: {
      getPopupContainer,
    },
    defaultValue: undefined,
    fieldName: 'parentId',
    label: '上级系统',
    dependencies: {
      show: (model) => model.parentId !== 0,
      triggerFields: ['parentId'],
    },
  },
  {
    component: 'Input',
    fieldName: 'ssId',
    label: '子系统编码',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'ssName',
    label: '子系统名称',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'ssInnerUrl',
    label: '内网地址',
  },
  {
    component: 'Input',
    fieldName: 'ssOuterUrl',
    label: '外网地址',
  },
  {
    component: 'InputNumber',
    fieldName: 'orderNum',
    help: '排序, 数字越小越靠前',
    label: '显示顺序',
    defaultValue: 0,
  },
  {
    component: 'InputTextArea',
    fieldName: 'remark',
    label: '备注',
  },
];
