import type { VxeGridProps } from '#/adapter/vxe-table';

import { Tag } from 'ant-design-vue';

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60 },
  { type: 'seq', title: '序号', width: 50 },
  {
    title: '定时流程编号',
    field: 'jobId',
    width: 180,
    showOverflow: 'tooltip',
  },
  {
    title: '数据日期',
    field: 'dataDate',
    width: 120,
  },
  {
    title: '运行状态',
    field: 'runStatus',
    width: 100,
    slots: {
      default: ({ row }) => {
        const statusMap: Record<string, { label: string; color: string }> = {
          success: { label: '任务完成', color: 'success' },
          fail: { label: '任务出错', color: 'error' },
          running: { label: '任务运行中', color: 'processing' },
        };
        const status = statusMap[row.runStatus] || {
          label: row.runStatus,
          color: 'default',
        };
        return <Tag color={status.color}>{status.label}</Tag>;
      },
    },
  },
  {
    title: '启动时间',
    field: 'beginTime',
    width: 160,
  },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    resizable: false,
    width: 100,
  },
];