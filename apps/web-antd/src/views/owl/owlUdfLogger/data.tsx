import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { getPopupContainer } from '@vben/utils';

import { Tag } from 'ant-design-vue';

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'jobId',
    label: '流程编号',
  },
  {
    component: 'Input',
    fieldName: 'taskId',
    label: '任务编号',
  },
  {
    component: 'DatePicker',
    fieldName: 'dataDate',
    label: '数据日期',
    componentProps: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD',
      getPopupContainer,
    },
  },
  {
    component: 'Input',
    fieldName: 'runTime',
    label: '运行时间',
  },
];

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
  },
  {
    title: '运行状态',
    field: 'runStatus',
    width: 100,
    slots: {
      default: ({ row }) => {
        const statusMap: Record<string, { label: string; color: string }> = {
          success: { label: '成功', color: 'success' },
          fail: { label: '失败', color: 'error' },
          running: { label: '运行中', color: 'processing' },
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
    title: '运行时间',
    field: 'runTime',
    width: 160,
    showOverflow: 'tooltip',
  },
  {
    title: '错误编号',
    field: 'errorNum',
    width: 120,
    showOverflow: 'tooltip',
  },
  {
    title: '错误信息',
    field: 'errorMsg',
    minWidth: 200,
    slots: { default: 'errorMsg' },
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
    width: 160,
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
    width: 160,
    showOverflow: 'tooltip',
  },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    resizable: false,
    width: 150,
  },
];