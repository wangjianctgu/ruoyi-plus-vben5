import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { getPopupContainer } from '@vben/utils';

import { Tag } from 'ant-design-vue';

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'taskId',
    label: '定时任务编号',
  },
  {
    component: 'Input',
    fieldName: 'taskName',
    label: '定时流程名称',
  },
  {
    component: 'Select',
    componentProps: {
      options: [
        { label: '每日', value: 'D' },
        { label: '每周', value: 'W' },
        { label: '每月', value: 'T' },
      ],
      getPopupContainer,
    },
    fieldName: 'runFreq',
    label: '频度',
  },
  {
    component: 'Select',
    componentProps: {
      options: [
        { label: '已启动', value: '1' },
        { label: '未启动', value: '0' },
      ],
      getPopupContainer,
    },
    fieldName: 'autoRegFlag',
    label: '是否已启动',
  },
  {
    component: 'Select',
    componentProps: {
      options: [
        { label: '节点1', value: 'node1' },
        { label: '节点2', value: 'node2' },
      ],
      getPopupContainer,
    },
    fieldName: 'serverNode',
    label: '服务器节点',
  },
];

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60 },
  {
    title: '任务编号',
    field: 'taskId',
    width: 220,
    fixed: 'left',
  },
  {
    title: '任务名称',
    field: 'taskName',
    width: 220,
  },
  {
    title: '频度',
    field: 'runFreq',
    width: 80,
    slots: {
      default: ({ row }) => {
        const runFreqMap: Record<string, string> = {
          D: '每日',
          W: '每周',
          T: '每月',
        };
        const label = runFreqMap[row.runFreq] || row.runFreq;
        return <Tag color="processing">{label}</Tag>;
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
    slots: { default: 'autoRegFlag' },
  },
  {
    title: '日历编号',
    field: 'calendarId',
    width: 120,
  },
  {
    title: '节假日逻辑',
    field: 'calendarFlag',
    width: 100,
    slots: {
      default: ({ row }) => {
        const calendarFlagMap: Record<string, string> = {
          '1': '跳过节假日',
          '0': '不跳过节假日',
        };
        const label = calendarFlagMap[row.calendarFlag] || row.calendarFlag;
        return <Tag>{label}</Tag>;
      },
    },
  },
  {
    title: '服务器节点',
    field: 'serverNode',
    width: 100,
    slots: {
      default: ({ row }) => {
        const serverNodeMap: Record<string, string> = {
          node1: '节点1',
          node2: '节点2',
        };
        const label = serverNodeMap[row.serverNode] || row.serverNode;
        return <Tag>{label}</Tag>;
      },
    },
  },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    resizable: false,
    width: 200,
  },
];
