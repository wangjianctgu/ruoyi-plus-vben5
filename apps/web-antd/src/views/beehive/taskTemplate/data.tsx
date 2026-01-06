import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { getPopupContainer } from '@vben/utils';

import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'taskTemplateId',
    label: '任务模板ID',
    componentProps: {
      placeholder: '请输入任务模板ID',
    },
  },
  {
    component: 'Input',
    fieldName: 'taskTemplateName',
    label: '任务模板名称',
    componentProps: {
      placeholder: '请输入任务名称',
    },
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      placeholder: '请选择频度',
      options: getDictOptions('beehive_task_freq_r1104'),
    },
    fieldName: 'taskFrequence',
    label: '频度',
  },
];

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60, fixed: 'left' },
  {
    field: 'taskTemplateId',
    title: '任务模板ID',
    minWidth: 120,
  },
  {
    field: 'taskTemplateName',
    title: '任务模板名称',
    minWidth: 150,
  },
  {
    field: 'taskFrequence',
    title: '频度',
    width: 80,
    slots: {
      default: ({ row }) =>
        renderDict(row.taskFrequence, 'beehive_task_freq_r1104'),
    },
  },
  {
    field: 'startMode',
    title: '启动方式',
    width: 100,
    slots: {
      default: ({ row }) =>
        renderDict(row.startMode, 'beehive_task_start_mode'),
    },
  },
  {
    field: 'offsetDays',
    title: '偏移天数',
    width: 90,
  },
  {
    field: 'startTime',
    title: '下发时间',
    width: 90,
  },
  {
    field: 'summaryTypeId',
    title: '汇总关系',
    minWidth: 60,
  },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    minWidth: 400,
  },
];

export const drawerSchema: FormSchemaGetter = () => [
  {
    component: 'Divider',
    label: '基本信息',
    fieldName: 'divider_basic',
  },
  {
    component: 'Input',
    fieldName: 'taskTemplateId',
    label: '任务模板ID',
    rules: 'required',
    dependencies: {
      triggerFields: ['isUpdate'],
      disabled: (params) => !!params.isUpdate,
    },
  },
  {
    component: 'Input',
    fieldName: 'taskTemplateName',
    label: '任务名称',
    rules: 'required',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('beehive_task_freq_r1104'),
    },
    fieldName: 'taskFrequence',
    label: '频度',
    rules: 'required',
  },
  {
    component: 'Divider',
    label: '任务启动',
    fieldName: 'divider_start',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('beehive_task_start_mode'),
    },
    fieldName: 'startMode',
    label: '启动方式',
    rules: 'required',
  },
  {
    component: 'InputNumber',
    fieldName: 'offsetDays',
    label: '偏移天数',
    rules: 'required',
    componentProps: {
      min: 0,
      max: 100,
      style: { width: '100% ' },
    },
  },
  {
    component: 'TimePicker',
    fieldName: 'startTime',
    label: '下发时间',
    rules: 'required',
    componentProps: {
      format: 'HH:mm',
      valueFormat: 'HH:mm',
      style: { width: '100% ' },
    },
  },
  {
    component: 'CheckboxGroup',
    fieldName: 'initOpers',
    label: '初始化操作',
    componentProps: {
      options: getDictOptions('beehive_init_operate'),
    },
  },
  {
    component: 'Switch',
    fieldName: 'initAuto',
    label: '自动跑批',
    componentProps: {
      checkedValue: 'Y',
      unCheckedValue: 'N',
      class: 'w-auto',
    },
  },
  {
    component: 'Switch',
    fieldName: 'needReady',
    label: '是否准备',
    componentProps: {
      checkedValue: 'Y',
      unCheckedValue: 'N',
      class: 'w-auto',
    },
  },
  {
    component: 'Divider',
    label: '汇总关系',
    fieldName: 'divider_summary',
  },
  {
    component: 'Select',
    fieldName: 'summaryTypeId',
    label: '汇总关系',
    rules: 'required',
    componentProps: {
      getPopupContainer,
      // Options will be fetched in the component
    },
  },
  {
    fieldName: 'bankTreeSlot',
    label: '选择机构',
    component: 'Input',
    slot: 'bankTreeSlot',
  },
  // Institution Tree will be handled manually in the drawer
  {
    component: 'Divider',
    label: '审核设置',
    fieldName: 'divider_audit',
  },
  {
    component: 'Switch',
    fieldName: 'needReview',
    label: '本级复核',
    componentProps: { checkedValue: 'Y', unCheckedValue: 'N', class: 'w-auto' },
  },
  {
    component: 'Switch',
    fieldName: 'needAuditSelf',
    label: '本级审核',
    componentProps: { checkedValue: 'Y', unCheckedValue: 'N', class: 'w-auto' },
  },
  {
    component: 'Switch',
    fieldName: 'needAuditSup',
    label: '上级审核',
    componentProps: { checkedValue: 'Y', unCheckedValue: 'N', class: 'w-auto' },
  },
  {
    component: 'Switch',
    fieldName: 'needFourEyes',
    label: '四眼复核',
    componentProps: { checkedValue: 'Y', unCheckedValue: 'N', class: 'w-auto' },
  },
  {
    component: 'Switch',
    fieldName: 'manualSelectOrgs',
    label: '手动选择机构',
    componentProps: { checkedValue: 'Y', unCheckedValue: 'N', class: 'w-auto' },
  },
  {
    component: 'InputNumber',
    fieldName: 'systemDeadlineDays',
    label: '监管上报偏移(天)',
    componentProps: { min: 0 },
  },
  {
    component: 'TimePicker',
    fieldName: 'systemDeadline',
    label: '监管上报时间',
    componentProps: { format: 'HH:mm', valueFormat: 'HH:mm' },
  },
  {
    component: 'InputNumber',
    fieldName: 'innerDeadlineDays',
    label: '内部审核偏移(天)',
    componentProps: { min: 0 },
  },
  {
    component: 'TimePicker',
    fieldName: 'innerDeadline',
    label: '内部审核时间',
    componentProps: { format: 'HH:mm', valueFormat: 'HH:mm' },
  },
  {
    component: 'Select',
    fieldName: 'workDayId',
    label: '工作日历',
    componentProps: {
      getPopupContainer,
      // Options will be fetched in the component
    },
  },
  {
    component: 'Divider',
    label: '其他',
    fieldName: 'divider_other',
  },
  {
    fieldName: 'reportSelectionSlot',
    label: '报表选择',
    component: 'Input',
    slot: 'reportSelectionSlot',
  },
  {
    component: 'Textarea',
    fieldName: 'taskDesc',
    label: '任务说明',
  },
];
