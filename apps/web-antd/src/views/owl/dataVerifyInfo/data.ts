import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'templateId',
    label: '模板编号',
  },
  {
    component: 'Input',
    fieldName: 'dataDate',
    label: '数据日期',
  },
  {
    component: 'Input',
    fieldName: 'instId',
    label: '机构',
  },
  {
    component: 'Input',
    fieldName: 'columnId',
    label: '列名',
  },
  {
    component: 'Input',
    fieldName: 'dataTable',
    label: '数据表',
  },
  {
    component: 'Input',
    fieldName: 'ruleImpId',
    label: '校验ID',
  },
  {
    component: 'Input',
    fieldName: 'errColVal',
    label: '数值',
  },
  {
    component: 'Input',
    fieldName: 'createBy',
    label: '创建者',
  },
  {
    component: 'DatePicker',
    fieldName: 'createTime',
    label: '创建时间',
  },
  {
    component: 'Input',
    fieldName: 'updateBy',
    label: '更新者',
  },
  {
    component: 'DatePicker',
    fieldName: 'updateTime',
    label: '更新时间',
  },
];

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60 },
  {
    title: '模板编号',
    field: 'templateId',
    width: 120,
    showOverflow: 'tooltip',
  },
  {
    title: '数据日期',
    field: 'dataDate',
    width: 120,
    showOverflow: 'tooltip',
  },
  {
    title: '机构',
    field: 'instId',
    width: 120,
    showOverflow: 'tooltip',
  },
  {
    title: '错误信息',
    field: 'errorInfo',
    width: 250,
    showOverflow: 'tooltip',
  },
  {
    title: '列名',
    field: 'columnId',
    width: 120,
    showOverflow: 'tooltip',
  },
  {
    title: '数据表',
    field: 'dataTable',
    width: 150,
    showOverflow: 'tooltip',
  },
  {
    title: '校验ID',
    field: 'ruleImpId',
    width: 120,
    showOverflow: 'tooltip',
  },
  {
    title: '数值',
    field: 'errColVal',
    width: 150,
    showOverflow: 'tooltip',
  },
  {
    title: '创建者',
    field: 'createBy',
    width: 100,
    showOverflow: 'tooltip',
  },
  {
    title: '创建时间',
    field: 'createTime',
    width: 180,
    showOverflow: 'tooltip',
  },
  {
    title: '更新者',
    field: 'updateBy',
    width: 100,
    showOverflow: 'tooltip',
  },
  {
    title: '更新时间',
    field: 'updateTime',
    width: 180,
    showOverflow: 'tooltip',
  },
];