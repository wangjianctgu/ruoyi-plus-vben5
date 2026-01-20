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
];

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60, fixed: 'left' },
  { type: 'seq', title: '序号', width: 60, align: 'center' },
  {
    title: '报表编号',
    field: 'caliberId',
    minWidth: 180,
    sortable: true,
  },
  {
    title: '报表名称',
    field: 'reportName',
    minWidth: 220,
    showOverflow: 'tooltip',
  },
  {
    title: '最后操作',
    field: 'lastWfOper',
    width: 100,
  },
  {
    title: '进度',
    field: 'progress',
    width: 80,
    slots: { default: 'progress' },
  },
  {
    title: '填报状态',
    field: 'inputStatus',
    width: 100,
    slots: { default: 'inputStatus' },
  },
  {
    title: '校验状态',
    field: 'verifyStatus',
    width: 100,
    slots: { default: 'verifyStatus' },
  },
  {
    title: '总分校验',
    field: 'totalVeriftStatus',
    width: 120,
    slots: { default: 'totalVeriftStatus' },
  },
  {
    title: '预警状态',
    field: 'warningStatus',
    width: 100,
    slots: { default: 'warningStatus' },
  },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    width: 120,
  },
];
