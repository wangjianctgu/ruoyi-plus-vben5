import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { getPopupContainer } from '@vben/utils';

import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Select',
    fieldName: 'taskTemplateId',
    label: '任务模板',
    componentProps: {
      placeholder: '请选择任务模板',
      showSearch: true,
      filterOption: (input: string, option: any) =>
        option.label.toLowerCase().includes(input.toLowerCase()),
      options: [], // Will be filled in the view
    },
  },
  {
    component: 'DatePicker',
    fieldName: 'dataDate',
    label: '数据日期',
    componentProps: {
      placeholder: '选择日期',
      valueFormat: 'YYYY-MM-DD',
      style: { width: '100%' },
    },
  },
  {
    component: 'Select',
    fieldName: 'taskStatus',
    label: '任务状态',
    componentProps: {
      getPopupContainer,
      placeholder: '请选择任务状态',
      options: getDictOptions('beehive_task_status'),
    },
  },
];

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60, fixed: 'left' },
  { type: 'seq', title: '序号', width: 60, align: 'center' },
  {
    field: 'taskTemplateId',
    title: '任务模板编号',
    width: 130,
    sortable: true,
  },
  {
    field: 'taskTemplateName',
    title: '任务模板名称',
    minWidth: 180,
  },
  {
    field: 'dataDate',
    title: '数据日期',
    width: 120,
    sortable: true,
  },
  {
    field: 'startTime',
    title: '任务下发日期',
    width: 160,
    sortable: true,
  },
  {
    field: 'startInputTime',
    title: '任务填报日期',
    width: 160,
    sortable: true,
  },
  {
    field: 'taskStatus',
    title: '任务状态',
    width: 120,
    sortable: true,
    slots: {
      default: ({ row }) => renderDict(row.taskStatus, 'beehive_task_status'),
    },
  },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    width: 220,
  },
];
