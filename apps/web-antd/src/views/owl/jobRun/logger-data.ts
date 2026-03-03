import type { VxeGridProps } from '#/adapter/vxe-table';

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60 },
  { type: 'seq', title: '序号', width: 50 },
  {
    title: '流程编号',
    field: 'jobId',
    width: 150,
    showOverflow: 'tooltip',
  },
  {
    title: '任务编号',
    field: 'taskId',
    width: 150,
    showOverflow: 'tooltip',
  },
  {
    title: '数据日期',
    field: 'dataDate',
    width: 120,
    showOverflow: 'tooltip',
  },
  {
    title: '运行状态',
    field: 'runStatus',
    width: 120,
    showOverflow: 'tooltip',
    slots: { default: 'runStatus' },
  },
  {
    title: '运行时间',
    field: 'beginTime',
    width: 180,
    showOverflow: 'tooltip',
  },
  {
    title: '结束时间',
    field: 'endTime',
    width: 180,
    showOverflow: 'tooltip',
  },
  {
    title: '错误信息',
    field: 'errorMsg',
    width: 220,
    showOverflow: 'tooltip',
  },
  {
    title: '错误详情',
    field: 'errorStackInfo',
    width: 120,
    showOverflow: 'tooltip',
    slots: { default: 'errorStackInfo' },
  },
];