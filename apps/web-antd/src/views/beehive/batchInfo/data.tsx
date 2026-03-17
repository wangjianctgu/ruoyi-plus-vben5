import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { getPopupContainer } from '@vben/utils';

import { getTaskTemplatesForCombo } from '#/api/beehive/batchInfo';
import { getSsIdFromPath } from '#/utils/ssid';

/**
 * 查询表单配置
 */
export const querySchema: FormSchemaGetter = () => [
  {
    component: 'ApiSelect',
    componentProps: {
      api: () => getTaskTemplatesForCombo(getSsIdFromPath()),
      getPopupContainer,
      // 仅展示模板名称，不带日期混淆
      labelField: 'taskTemplateName',
      valueField: 'taskTemplateId',
      placeholder: '按模板筛选',
      showSearch: true,
      allowClear: true,
    },
    fieldName: 'taskTemplateId',
    label: '任务模板',
  },
  {
    component: 'DatePicker',
    componentProps: {
      placeholder: '数据日期',
      valueFormat: 'YYYY-MM-DD',
      style: { width: '100%' },
    },
    fieldName: 'dataDate',
    label: '数据日期',
  },
  {
    component: 'Select',
    componentProps: {
      options: [
        { label: '自动', value: 'auto' },
        { label: '手动', value: 'manual' },
      ],
      placeholder: '请选择启动方式',
      allowClear: true,
    },
    fieldName: 'startMode',
    label: '启动方式',
  },
];

/**
 * 表格列配置
 */
export const columns: VxeGridProps['columns'] = [
  { type: 'seq', title: '序号', width: 60, align: 'center' },
  { field: 'host', title: '服务器', minWidth: 120, align: 'center' },
  {
    field: 'owner',
    title: '批所有者',
    minWidth: 100,
    align: 'center',
    formatter: ({ cellValue }: { cellValue: any }) =>
      cellValue === 'null' ? '-' : cellValue,
  },
  { field: 'startMode', title: '启动', minWidth: 80, align: 'center' },
  {
    field: 'startTime',
    title: '启动时间',
    minWidth: 140,
    align: 'center',
    slots: {
      default: ({ row }: { row: any }) => {
        if (!row.startTime) return '';
        const parts = row.startTime.split(' ');
        const date = parts[0];
        const time = parts[1] || '';
        return (
          <div>
            <div>{date}</div>
            <div class="text-xs text-gray-400">{time}</div>
          </div>
        );
      },
    },
  },
  {
    field: 'endTime',
    title: '结束时间',
    minWidth: 140,
    align: 'center',
    slots: {
      default: ({ row }: { row: any }) => {
        if (!row.endTime) return '';
        const parts = row.endTime.split(' ');
        const date = parts[0];
        const time = parts[1] || '';
        return (
          <div>
            <div>{date}</div>
            <div class="text-xs text-gray-400">{time}</div>
          </div>
        );
      },
    },
  },
  { field: 'taskTemplateName', title: '模板', minWidth: 120, align: 'center' },
  { field: 'dataDate', title: '数据日期', minWidth: 120, align: 'center' },
  {
    field: 'banks',
    title: '包含机构',
    minWidth: 120,
    showOverflow: true,
    align: 'center',
  },
  {
    field: 'reports',
    title: '包含报表',
    minWidth: 120,
    showOverflow: true,
    align: 'center',
  },
  {
    field: 'operates',
    title: '包含操作',
    minWidth: 200,
    showOverflow: true,
    align: 'center',
  },
  {
    field: 'totalOperates',
    title: '总操作数',
    minWidth: 100,
    align: 'center',
  },
  {
    field: 'finishOperates',
    title: '完成操作数',
    minWidth: 110,
    align: 'center',
  },
  {
    field: 'errorOperates',
    title: '出错操作数',
    minWidth: 110,
    align: 'center',
    slots: {
      default: 'errorOperates',
    },
  },
  {
    field: 'finishPercent',
    title: '完成操作比',
    minWidth: 110,
    align: 'center',
  },
  { field: 'threadId', title: '主线程', minWidth: 180, align: 'center' },
  {
    field: 'monitor',
    title: '监控',
    width: 60,
    align: 'center',
    slots: { default: 'monitor' },
  },
  {
    field: 'status',
    title: '状态',
    width: 60,
    align: 'center',
    slots: { default: 'status' },
  },
];

/**
 * 错误列表表格列配置
 */
export const errorColumns: VxeGridProps['columns'] = [
  { type: 'seq', title: '序号', width: 50, align: 'center' },
  { field: 'errorTime', title: '发生时间', width: 150, align: 'center' },
  { field: 'threadId', title: '线程号', width: 100, align: 'center' },
  { field: 'bankId', title: '机构', width: 100, align: 'center' },
  { field: 'reportId', title: '报表', width: 100, align: 'center' },
  { field: 'operate', title: '操作', width: 120, align: 'center' },
  {
    field: 'errorMsg',
    title: '错误信息',
    minWidth: 500,
    showOverflow: true,
    slots: { default: 'errorMsg' },
  },
];
