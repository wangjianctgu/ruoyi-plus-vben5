import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { getPopupContainer } from '@vben/utils';

import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';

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
      getPopupContainer,
      options: getDictOptions('owl_run_freq'),
    },
    fieldName: 'runFreq',
    label: '频度',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('owl_auto_reg_flag'),
    },
    fieldName: 'autoRegFlag',
    label: '是否已启动',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('owl_server_node'),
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
    showOverflow: 'tooltip',
  },
  {
    title: '任务名称',
    field: 'taskName',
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

export const modalSchema: FormSchemaGetter = () => [
  {
    component: 'Select',
    fieldName: 'taskId',
    label: '任务编号',
    rules: 'required',
    componentProps: {
      getPopupContainer,
      showSearch: true,
      filterOption: (input: string, option: any) => {
        return option.value.toLowerCase().includes(input.toLowerCase());
      },
      options: 'taskList',
    },
    dependencies: {
      triggerFields: ['openType'],
      show: ({ values }) => values.openType !== 'update',
    },
  },
  {
    component: 'Select',
    fieldName: 'taskName',
    label: '任务名称',
    rules: 'required',
    componentProps: {
      getPopupContainer,
      showSearch: true,
      filterOption: (input: string, option: any) => {
        return option.label.toLowerCase().includes(input.toLowerCase());
      },
      options: 'taskList',
    },
    dependencies: {
      triggerFields: ['openType'],
      show: ({ values }) => values.openType !== 'update',
    },
  },
  {
    component: 'Select',
    fieldName: 'runFreq',
    label: '频度',
    rules: 'required',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('owl_run_freq'),
      onChange: 'handleRunFreqChange',
    },
  },
  {
    component: 'Select',
    fieldName: 'dayOffset',
    label: '偏移天数',
    componentProps: {
      getPopupContainer,
      options: 'dayOffsetList',
    },
  },
  {
    component: 'TimePicker',
    fieldName: 'timeOffset',
    label: '开始时间',
    componentProps: {
      getPopupContainer,
      format: 'HH:mm:ss',
      valueFormat: 'HH:mm:ss',
    },
  },
  {
    component: 'Select',
    fieldName: 'calendarId',
    label: '日历编号',
    componentProps: {
      getPopupContainer,
      showSearch: true,
      filterOption: (input: string, option: any) => {
        return option.label.toLowerCase().includes(input.toLowerCase());
      },
      options: 'calendarList',
    },
  },
  {
    component: 'Select',
    fieldName: 'calendarFlag',
    label: '节假日逻辑',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('owl_calendar_flag'),
    },
  },
  {
    component: 'Switch',
    fieldName: 'autoRegFlag',
    label: '自动运行',
    componentProps: {
      checkedValue: '1',
      unCheckedValue: '0',
    },
  },
  {
    component: 'Select',
    fieldName: 'serverNode',
    label: '服务器节点',
    rules: 'required',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('owl_server_node'),
    },
  },
];
