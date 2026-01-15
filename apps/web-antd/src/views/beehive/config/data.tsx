import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { Tag } from 'ant-design-vue';

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 50 },
  { field: 'configName', title: '参数名称', minWidth: 200, showOverflow: true },
  { field: 'configKey', title: '参数键名', minWidth: 200, showOverflow: true },
  { field: 'configValue', title: '参数键值', width: 120, showOverflow: true },
  {
    field: 'configType',
    title: '系统内置',
    width: 100,
    slots: {
      default: ({ row }: { row: any }) => {
        const type = row.configType === 'Y' ? 'success' : 'warning';
        const text = row.configType === 'Y' ? '是' : '否';
        return <Tag color={type}>{text}</Tag>;
      },
    },
  },
  { field: 'remark', title: '备注', minWidth: 200, showOverflow: true },
  { field: 'ssId', title: '子系统编号', width: 100 },
  { field: 'createTime', title: '创建时间', width: 180 },
  {
    title: '操作',
    field: 'action',
    fixed: 'right',
    width: 150,
    slots: { default: 'action' },
  },
];

export const querySchema: FormSchemaGetter = () => [
  {
    fieldName: 'configName',
    label: '参数名称',
    component: 'Input',
  },
  {
    fieldName: 'configKey',
    label: '参数键名',
    component: 'Input',
  },
  {
    fieldName: 'configType',
    label: '系统内置',
    component: 'Select',
    componentProps: {
      options: [
        { label: '是', value: 'Y' },
        { label: '否', value: 'N' },
      ],
    },
  },
  {
    fieldName: 'createTimeRange',
    label: '创建时间',
    component: 'RangePicker',
    componentProps: {
      valueFormat: 'YYYY-MM-DD HH:mm:ss',
    },
  },
];

export const drawerSchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    dependencies: {
      show: () => false,
      triggerFields: [''],
    },
    fieldName: 'configId',
    label: 'id',
  },
  {
    fieldName: 'configName',
    label: '参数名称',
    component: 'Input',
    rules: 'required',
  },
  {
    fieldName: 'configKey',
    label: '参数键名',
    component: 'Input',
    rules: 'required',
  },
  {
    fieldName: 'configValue',
    label: '参数键值',
    component: 'Input',
    rules: 'required',
  },
  {
    fieldName: 'configType',
    label: '系统内置',
    component: 'RadioGroup',
    defaultValue: 'Y',
    componentProps: {
      options: [
        { label: '是', value: 'Y' },
        { label: '否', value: 'N' },
      ],
    },
  },
  {
    fieldName: 'ssId',
    label: '子系统编号',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'remark',
    label: '备注',
    component: 'InputTextArea',
  },
];
