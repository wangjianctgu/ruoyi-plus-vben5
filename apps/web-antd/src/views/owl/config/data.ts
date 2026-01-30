import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { getPopupContainer } from '@vben/utils';

import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'configName',
    label: '参数名称',
  },
  {
    component: 'Input',
    fieldName: 'configKey',
    label: '参数键名',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('sys_yes_no'),
    },
    fieldName: 'configType',
    label: '系统内置',
  },
  {
    component: 'RangePicker',
    fieldName: 'createTime',
    label: '创建时间',
  },
];

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60 },
  {
    title: '参数名称',
    field: 'configName',
    showOverflow: 'tooltip',
    width: 250,
  },
  {
    title: '参数KEY',
    field: 'configKey',
    showOverflow: 'tooltip',
    width: 250,
  },
  {
    title: '参数Value',
    field: 'configValue',
    showOverflow: 'tooltip',
    width: 120,
  },
  {
    title: '系统内置',
    field: 'configType',
    width: 80,
    slots: {
      default: ({ row }) => {
        return renderDict(row.configType, 'sys_yes_no');
      },
    },
  },
  {
    title: '备注',
    field: 'remark',
    showOverflow: 'tooltip',
  },
  {
    title: '子系统编号',
    field: 'ssId',
    width: 60,
  },
  {
    title: '创建时间',
    field: 'createTime',
    width: 155,
  },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    resizable: false,
    width: 155,
  },
];

export const modalSchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    dependencies: {
      show: () => false,
      triggerFields: [''],
    },
    fieldName: 'configId',
    label: '参数主键',
  },
  {
    component: 'Input',
    fieldName: 'configName',
    label: '参数名称',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'configKey',
    label: '参数键名',
    rules: 'required',
  },
  {
    component: 'Textarea',
    formItemClass: 'items-start',
    fieldName: 'configValue',
    label: '参数键值',
    componentProps: {
      autoSize: true,
    },
    rules: 'required',
  },
  {
    component: 'RadioGroup',
    componentProps: {
      buttonStyle: 'solid',
      options: getDictOptions('sys_yes_no'),
      optionType: 'button',
    },
    defaultValue: 'Y',
    fieldName: 'configType',
    label: '系统内置',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'ssId',
    label: '子系统编号',
    defaultValue: 'OWL',
    disabled: true,
  },
  {
    component: 'Textarea',
    fieldName: 'remark',
    formItemClass: 'items-start',
    label: '备注',
  },
];