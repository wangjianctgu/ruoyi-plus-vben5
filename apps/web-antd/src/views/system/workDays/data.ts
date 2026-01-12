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
    component: 'Input',
    fieldName: 'ssId',
    label: '子系统编号',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('sys_is_work_day'),
    },
    fieldName: 'isWorkDay',
    label: '是否工作日',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('sys_day_of_week'),
    },
    fieldName: 'dayOfWeek',
    label: '周几',
  },
  {
    component: 'RangePicker',
    fieldName: 'dateValue',
    label: '日期范围',
  },
];

// 列表模式的列配置
export const listColumns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60 },
  {
    title: '日期',
    field: 'dateValue',
    width: 120,
  },
  {
    title: '是否工作日',
    field: 'isWorkDay',
    width: 120,
    slots: {
      default: ({ row }) => {
        return renderDict(row.isWorkDay, 'sys_is_work_day');
      },
    },
  },
  {
    title: '周几',
    field: 'dayOfWeek',
    width: 100,
    slots: {
      default: ({ row }) => {
        return renderDict(row.dayOfWeek, 'sys_day_of_week');
      },
    },
  },
  {
    title: '工作日信息',
    field: 'dayInfo',
    showOverflow: true,
  },
  {
    title: '日历编号',
    field: 'calendarId',
    width: 120,
  },
  {
    title: '日历名称',
    field: 'calendarName',
    width: 150,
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
    title: '子系统编号',
    field: 'ssId',
    width: 120,
  },
  {
    title: '备注',
    field: 'remark',
  },
  {
    title: '创建者',
    field: 'createByName',
    width: 100,
  },
  {
    title: '创建时间',
    field: 'createTime',
    width: 180,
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

// 日历模式的列配置（简化版，主要用于日历视图的数据展示）
export const calendarColumns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60 },
  {
    title: '日期',
    field: 'dateValue',
    width: 120,
  },
  {
    title: '是否工作日',
    field: 'isWorkDay',
    width: 120,
    slots: {
      default: ({ row }) => {
        return renderDict(row.isWorkDay, 'sys_is_work_day');
      },
    },
  },
  {
    title: '工作日信息',
    field: 'dayInfo',
    showOverflow: true,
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

// 根据模式返回不同的列配置
export function getColumns(calendarMode: number): VxeGridProps['columns'] {
  return calendarMode === 1 ? calendarColumns : listColumns;
}

export const modalSchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    dependencies: {
      show: () => false,
      triggerFields: [''],
    },
    fieldName: 'swdId',
    label: 'ID',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
    },
    fieldName: 'swcId',
    label: '日历',
    rules: 'required',
    dependencies: {
      show: (model) => !model.swcId,
      triggerFields: ['swcId'],
    },
  },
  {
    component: 'DatePicker',
    componentProps: {
      getPopupContainer,
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD',
    },
    fieldName: 'dateValue',
    label: '日期',
    rules: 'required',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('sys_is_work_day'),
    },
    fieldName: 'isWorkDay',
    label: '是否工作日',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('sys_day_of_week'),
    },
    fieldName: 'dayOfWeek',
    label: '周几',
  },
  {
    component: 'Textarea',
    fieldName: 'dayInfo',
    formItemClass: 'items-start',
    label: '工作日信息',
  },
  {
    component: 'Textarea',
    fieldName: 'remark',
    formItemClass: 'items-start',
    label: '备注',
  },
];
