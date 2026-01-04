import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { getPopupContainer } from '@vben/utils';

import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'sqlId',
    label: 'SQL_ID',
  },
  {
    component: 'Input',
    fieldName: 'sqlShortName',
    label: 'SQL简称',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      placeholder: '请选择SQL主题',
      options: getDictOptions('beehive_sql_subject'),
    },
    fieldName: 'sqlSubject',
    label: 'SQL主题',
  },
];

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60, fixed: 'left' },
  {
    field: 'sqlId',
    title: 'SQL_ID',
    minWidth: 100,
  },
  {
    field: 'sqlShortName',
    title: 'SQL简称',
    minWidth: 120,
  },
  {
    field: 'sqlDesc',
    title: 'SQL描述',
    minWidth: 150,
  },
  {
    field: 'sqlSelectInit',
    title: 'SELECT子句',
    minWidth: 150,
  },
  {
    field: 'sqlSelectDetail',
    title: 'SQL详情',
    minWidth: 150,
  },
  {
    field: 'sqlBody',
    title: 'SQL主体',
    minWidth: 200,
  },
  {
    field: 'sqlGroupInit',
    title: 'GROUP子句',
    minWidth: 150,
  },
  {
    field: 'sqlDetailId',
    title: 'SQL默认ID',
    minWidth: 120,
  },
  {
    field: 'sqlSubject',
    title: 'SQL主题',
    minWidth: 120,
    slots: {
      default: ({ row }) => renderDict(row.sqlSubject, 'beehive_sql_subject'),
    },
  },
  {
    field: 'sqlUseage',
    title: 'sql用途',
    minWidth: 120,
    slots: {
      default: ({ row }) => renderDict(row.sqlUseage, 'beehive_sql_usage'),
    },
  },
  {
    field: 'outDsName',
    title: '外部数据源名',
    minWidth: 120,
  },
  {
    field: 'updateTime',
    title: '更新时间',
    minWidth: 160,
  },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    width: 160,
  },
];

export const drawerSchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'sqlId',
    label: 'SQL_ID',
    dependencies: {
      show: (params) => !!params.sqlId,
      triggerFields: ['sqlId'],
    },
    componentProps: {
      disabled: true,
    },
  },
  {
    component: 'Input',
    fieldName: 'sqlShortName',
    label: 'SQL简称',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'sqlDesc',
    label: 'SQL描述',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'sqlSelectInit',
    label: 'SELECT子句',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'sqlSelectDetail',
    label: 'SQL详情',
    rules: 'required',
  },
  {
    component: 'Textarea',
    fieldName: 'sqlBody',
    label: 'SQL主体',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'sqlGroupInit',
    label: 'GROUP子句',
  },
  {
    component: 'Input',
    fieldName: 'sqlDetailId',
    label: 'SQL默认ID',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      placeholder: '请选择SQL主题',
      options: getDictOptions('beehive_sql_subject'),
    },
    fieldName: 'sqlSubject',
    label: 'SQL主题',
    rules: 'required',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      placeholder: '请选择sql用途',
      options: getDictOptions('beehive_sql_usage'),
    },
    fieldName: 'sqlUseage',
    label: 'sql用途',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'outDsName',
    label: '外部数据源名',
  },
];
