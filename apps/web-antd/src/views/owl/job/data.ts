import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { getPopupContainer } from '@vben/utils';

import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'jobId',
    label: '定时流程编号',
  },
  {
    component: 'Input',
    fieldName: 'jobName',
    label: '定时流程名称',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('owl_auto_reg_flag'),
    },
    fieldName: 'autoRegFlag',
    label: '自动运行',
  },
];

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60 },
  {
    title: '流程编号',
    field: 'jobId',
    width: 220,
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
    width: 80,
    slots: {
      default: ({ row }) => {
        return renderDict(row.runFreq, 'owl_run_freq');
      },
    },
  },
  {
    title: '偏移天数',
    field: 'dayOffset',
    width: 80,
  },
  {
    title: '开始时间',
    field: 'timeOffset',
    width: 100,
  },
  {
    title: '是否已启动',
    field: 'autoRegFlag',
    width: 100,
    slots: {
      default: 'autoRegFlag',
    },
  },
  {
    title: '日历编号',
    field: 'calendarId',
    width: 120,
    showOverflow: 'tooltip',
  },
  {
    title: '节假日逻辑',
    field: 'calendarFlag',
    width: 100,
    showOverflow: 'tooltip',
    slots: {
      default: ({ row }) => {
        return renderDict(row.calendarFlag, 'owl_calendar_flag');
      },
    },
  },
  {
    title: '服务器节点',
    field: 'serverNode',
    width: 100,
    slots: {
      default: ({ row }) => {
        return renderDict(row.serverNode, 'owl_server_node');
      },
    },
  },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    resizable: false,
    width: 180,
  },
];