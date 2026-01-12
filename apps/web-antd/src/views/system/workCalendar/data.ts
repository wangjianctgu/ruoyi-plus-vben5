import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { getPopupContainer } from '@vben/utils';

import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'calendarId',
    label: '日历编号',
  },
  {
    component: 'Input',
    fieldName: 'calendarName',
    label: '日历名称',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('sys_base_type'),
    },
    fieldName: 'baseType',
    label: '日历类型',
  },
  {
    component: 'DatePicker',
    componentProps: {
      getPopupContainer,
      picker: 'year',
      format: 'YYYY',
      valueFormat: 'YYYY',
    },
    fieldName: 'startYear',
    label: '起始年份',
  },
  {
    component: 'DatePicker',
    componentProps: {
      getPopupContainer,
      picker: 'year',
      format: 'YYYY',
      valueFormat: 'YYYY',
    },
    fieldName: 'endYear',
    label: '结束年份',
  },
  {
    component: 'Input',
    fieldName: 'ssId',
    label: '子系统编号',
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
    title: '日历编号',
    field: 'calendarId',
    width: 160,
  },
  {
    title: '日历名称',
    field: 'calendarName',
    width: 160,
  },
  {
    title: '日历类型',
    field: 'baseType',
    width: 120,
    slots: {
      default: ({ row }) => {
        return renderDict(row.baseType, 'sys_base_type');
      },
    },
  },
  {
    title: '起始年份',
    field: 'startYear',
    width: 100,
  },
  {
    title: '结束年份',
    field: 'endYear',
    width: 100,
  },
  {
    title: '排序',
    field: 'sort',
    width: 60,
  },
  {
    title: '子系统编号',
    field: 'ssId',
    width: 100,
  },
  {
    title: '备注',
    field: 'remark',
    showOverflow: true,
  },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    resizable: false,
    width: 130,
  },
  {
    field: 'calendarDetail',
    fixed: 'right',
    slots: { default: 'calendarDetail' },
    title: '日历明细',
    resizable: false,
    width: 180,
  },
];

export const modalSchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    dependencies: {
      show: () => false,
      triggerFields: [''],
    },
    fieldName: 'swcId',
    label: 'ID',
  },
  {
    component: 'Input',
    fieldName: 'calendarId',
    label: '日历编号',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'calendarName',
    label: '日历名称',
    rules: 'required',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('sys_base_type'),
    },
    fieldName: 'baseType',
    label: '日历类型',
    rules: 'required',
  },
  {
    component: 'DatePicker',
    componentProps: {
      getPopupContainer,
      picker: 'year',
      format: 'YYYY',
      valueFormat: 'YYYY',
    },
    fieldName: 'startYear',
    label: '起始年份',
    rules: 'required',
  },
  {
    component: 'DatePicker',
    componentProps: {
      getPopupContainer,
      picker: 'year',
      format: 'YYYY',
      valueFormat: 'YYYY',
    },
    fieldName: 'endYear',
    label: '结束年份',
    rules: 'required',
  },
  {
    component: 'InputNumber',
    fieldName: 'sort',
    label: '排序',
    defaultValue: 0,
  },
  {
    component: 'Input',
    fieldName: 'ssId',
    label: '子系统编号',
    rules: 'required',
  },
  {
    component: 'Textarea',
    fieldName: 'remark',
    formItemClass: 'items-start',
    label: '备注',
  },
];
