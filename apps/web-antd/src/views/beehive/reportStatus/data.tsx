import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Select',
    fieldName: 'taskInstance',
    label: '任务',
    componentProps: {
      placeholder: '请选择任务',
    },
  },
  {
    component: 'Select',
    fieldName: 'bankId',
    label: '机构',
    componentProps: {
      placeholder: '请选择机构',
    },
  },
  {
    component: 'Input',
    fieldName: 'reportId',
    label: '报表ID',
    componentProps: {
      placeholder: '请输入报表ID',
      allowClear: true,
    },
  },
];

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 55, align: 'center' },
  {
    field: 'taskTemplateId',
    title: '任务模板ID',
    align: 'center',
    minWidth: 100,
  },
  { field: 'reportId', title: '报表ID', align: 'center', minWidth: 100 },
  { field: 'bankId', title: '所属机构', align: 'center', minWidth: 100 },
  {
    field: 'dataDate',
    title: '数据日期',
    align: 'center',
    width: 120,
    slots: { default: 'dataDate' },
  },
  {
    field: 'inputStatus',
    title: '填报状态',
    align: 'center',
    width: 100,
    slots: { default: 'inputStatus' },
  },
  {
    field: 'verifyStatus',
    title: '校验状态',
    align: 'center',
    width: 100,
    slots: { default: 'verifyStatus' },
  },
  {
    field: 'totalVeriftStatus',
    title: '总分校验状态',
    align: 'center',
    width: 120,
    slots: { default: 'totalVeriftStatus' },
  },
  {
    field: 'warningStatus',
    title: '预警状态',
    align: 'center',
    width: 100,
    slots: { default: 'warningStatus' },
  },
  { field: 'submitUser', title: '提交人', align: 'center', width: 100 },
  { field: 'submitTime', title: '提交时间', align: 'center', width: 160 },
  {
    field: 'action',
    title: '操作',
    align: 'center',
    width: 180,
    fixed: 'right',
    slots: { default: 'action' },
  },
];
