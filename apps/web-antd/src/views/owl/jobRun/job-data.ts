import type { VxeGridProps } from '#/adapter/vxe-table';

export const columns: VxeGridProps['columns'] = [
  { type: 'seq', title: '序号', width: 50 },
  {
    title: '流程编号',
    field: 'jobId',
    width: 150,
    showOverflow: 'tooltip',
  },
  {
    title: '流程名称',
    field: 'jobName',
    width: 220,
    showOverflow: 'tooltip',
  },
  {
    title: '频度',
    field: 'runFreq',
    width: 100,
    showOverflow: 'tooltip',
  },
  {
    title: '服务器节点',
    field: 'serverNode',
    width: 150,
    showOverflow: 'tooltip',
  },
  {
    title: '是否已启动',
    field: 'autoRegFlag',
    width: 120,
    showOverflow: 'tooltip',
    slots: { default: 'autoRegFlag' },
  },
];