import type { VbenFormSchema } from '@vben/common-ui';
import type { BasicColumn } from '#/adapter/vxe-table';

import { h } from 'vue';

import { Tag } from 'ant-design-vue';

export const querySchema = (): VbenFormSchema[] => [
  {
    component: 'Input',
    defaultValue: '',
    field: 'jobId',
    label: '流程编号',
    fieldName: 'jobId',
    componentProps: {
      placeholder: '请输入流程编号',
      allowClear: true,
    },
  },
  {
    component: 'Input',
    defaultValue: '',
    field: 'runFreq',
    label: '频度',
    fieldName: 'runFreq',
    componentProps: {
      placeholder: '请输入频度',
      allowClear: true,
    },
  },
  {
    component: 'InputNumber',
    defaultValue: undefined,
    field: 'dayOffset',
    label: '偏移天数',
    fieldName: 'dayOffset',
    componentProps: {
      placeholder: '请输入偏移天数',
      allowClear: true,
      style: { width: '100%' },
    },
  },
  {
    component: 'Input',
    defaultValue: '',
    field: 'timeOffset',
    label: '开始时间',
    fieldName: 'timeOffset',
    componentProps: {
      placeholder: '请输入开始时间',
      allowClear: true,
    },
  },
  {
    component: 'Select',
    defaultValue: '',
    field: 'autoRegFlag',
    label: '自动运行',
    fieldName: 'autoRegFlag',
    componentProps: {
      placeholder: '请选择自动运行',
      allowClear: true,
      options: [
        { label: '是', value: '1' },
        { label: '否', value: '0' },
      ],
    },
  },
  {
    component: 'Input',
    defaultValue: '',
    field: 'dataDate',
    label: '数据日期',
    fieldName: 'dataDate',
    componentProps: {
      placeholder: '请输入数据日期',
      allowClear: true,
    },
  },
  {
    component: 'Select',
    defaultValue: '',
    field: 'isRun',
    label: '是否运行',
    fieldName: 'isRun',
    componentProps: {
      placeholder: '请选择是否运行',
      allowClear: true,
      options: [
        { label: '已运行', value: '已运行' },
        { label: '未运行', value: '未运行' },
      ],
    },
  },
  {
    component: 'Input',
    defaultValue: '',
    field: 'planBeginTime',
    label: '预计开始时间',
    fieldName: 'planBeginTime',
    componentProps: {
      placeholder: '请输入预计开始时间',
      allowClear: true,
    },
  },
  {
    component: 'Input',
    defaultValue: '',
    field: 'beginTime',
    label: '实际开始时间',
    fieldName: 'beginTime',
    componentProps: {
      placeholder: '请输入实际开始时间',
      allowClear: true,
    },
  },
];

export const columns: BasicColumn[] = [
  {
    type: 'checkbox',
    width: 50,
  },
  {
    title: '流程编号',
    field: 'jobId',
    width: 120,
  },
  {
    title: '频度',
    field: 'runFreq',
    width: 100,
    slots: { default: 'runFreq' },
  },
  {
    title: '偏移天数',
    field: 'dayOffset',
    width: 100,
  },
  {
    title: '开始时间',
    field: 'timeOffset',
    width: 100,
  },
  {
    title: '自动运行',
    field: 'autoRegFlag',
    width: 100,
    slots: { default: 'autoRegFlag' },
  },
  {
    title: '节假日逻辑',
    field: 'calendarFlag',
    width: 120,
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
  },
  {
    title: '是否运行',
    field: 'isRun',
    width: 100,
    slots: { default: 'isRun' },
  },
  {
    title: '预计开始时间',
    field: 'planBeginTime',
    width: 160,
  },
  {
    title: '实际开始时间',
    field: 'beginTime',
    width: 160,
  },
  {
    title: '操作',
    field: 'action',
    width: 100,
    fixed: 'right',
    slots: { default: 'action' },
  },
];