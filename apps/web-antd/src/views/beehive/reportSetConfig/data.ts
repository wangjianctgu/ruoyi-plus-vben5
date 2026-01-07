import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { getPopupContainer } from '@vben/utils';

import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';

/**
 * 报文集配置列表查询表单配置
 */
export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'legalInstNo',
    label: '法人机构编号',
    componentProps: {
      placeholder: '请输入法人机构编号',
    },
  },
  {
    component: 'Input',
    fieldName: 'legalInstName',
    label: '法人机构名称',
    componentProps: {
      placeholder: '请输入法人机构名称',
    },
  },
  {
    component: 'Input',
    fieldName: 'instNo',
    label: '机构编号',
    componentProps: {
      placeholder: '请输入机构编号',
    },
  },
  {
    component: 'Input',
    fieldName: 'instName',
    label: '机构名称',
    componentProps: {
      placeholder: '请输入机构名称',
    },
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('beehive_fitech_range_name'),
      placeholder: '请选择统计口径名称',
    },
    fieldName: 'fitechRangeName',
    label: '统计口径名称',
  },
  {
    component: 'Input',
    fieldName: 'reportSetNo',
    label: '报文集编号',
    componentProps: {
      placeholder: '请输入报文集编号',
    },
  },
  {
    component: 'Input',
    fieldName: 'reportSetName',
    label: '报文集名称',
    componentProps: {
      placeholder: '请输入报文集名称',
    },
  },
  {
    component: 'Input',
    fieldName: 'reportNo',
    label: '报表编号',
    componentProps: {
      placeholder: '请输入报表编号',
    },
  },
  {
    component: 'Input',
    fieldName: 'reportName',
    label: '报表名称',
    componentProps: {
      placeholder: '请输入报表名称',
    },
  },
  {
    component: 'Select',
    componentProps: {
      mode: 'multiple',
      getPopupContainer,
      options: getDictOptions('beehive_report_freqence'),
      placeholder: '请选择频度',
    },
    fieldName: 'reportFreqenceList',
    label: '频度',
  },
];

/**
 * 报文集配置列表表格列配置
 */
export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60 },
  {
    field: 'legalInstNo',
    title: '法人机构名称[编号]',
    minWidth: 160,
    showOverflow: true,
    slots: {
      default: ({ row }) => {
        return `${row.legalInstName || ''}[${row.legalInstNo || ''}]`;
      },
    },
  },
  {
    field: 'reportSetNo',
    title: '报文集名称[编号]',
    minWidth: 160,
    showOverflow: true,
    slots: {
      default: ({ row }) => {
        return `${row.reportSetName || ''}[${row.reportSetNo || ''}]`;
      },
    },
  },
  {
    field: 'instNo',
    title: '机构名称[编号]',
    minWidth: 150,
    showOverflow: true,
    slots: {
      default: ({ row }) => {
        return `${row.instName || ''}[${row.instNo || ''}]`;
      },
    },
  },
  {
    field: 'fitechRangeName',
    title: '统计口径名称',
    minWidth: 120,
    showOverflow: true,
    slots: {
      default: ({ row }) => {
        return renderDict(row.fitechRangeName, 'beehive_fitech_range_name');
      },
    },
  },
  {
    field: 'reportNo',
    title: '报表名称[编号]',
    minWidth: 150,
    showOverflow: true,
    slots: {
      default: ({ row }) => {
        return `${row.reportName || ''}[${row.reportNo || ''}]`;
      },
    },
  },
  {
    field: 'reportFreqence',
    title: '频度',
    width: 80,
    slots: {
      default: ({ row }) => {
        return renderDict(row.reportFreqence, 'beehive_report_freqence');
      },
    },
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

/**
 * 口径机构表格列配置
 */
export const fitechRangeColumns: VxeGridProps['columns'] = [
  { type: 'seq', title: '序号', width: 50, align: 'center' },
  {
    field: 'legalInstNo',
    title: '法人机构名称[编号]',
    minWidth: 160,
    showOverflow: true,
    slots: {
      default: ({ row }) => {
        return `${row.legalInstName || ''}[${row.legalInstNo || ''}]`;
      },
    },
  },
  {
    field: 'instNo',
    title: '机构名称[编号]',
    minWidth: 150,
    showOverflow: true,
    slots: {
      default: ({ row }) => {
        return `${row.instName || ''}[${row.instNo || ''}]`;
      },
    },
  },
  {
    field: 'fitechRangeName',
    title: '统计口径名称',
    width: 120,
    slots: {
      default: ({ row }) => {
        return renderDict(row.fitechRangeName, 'beehive_fitech_range_name');
      },
    },
  },
];

/**
 * 报表列表表格列配置
 */
export const reportColumns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 50 },
  { type: 'seq', title: '序号', width: 50, align: 'center' },
  {
    field: 'reportId',
    title: '报表编号',
    minWidth: 100,
    showOverflow: true,
  },
  {
    field: 'reportName',
    title: '报表名称',
    minWidth: 150,
    showOverflow: true,
  },
  {
    field: 'reportFreqence',
    title: '频度',
    width: 80,
    slots: {
      default: ({ row }) => {
        return renderDict(row.reportFreqence, 'beehive_report_freqence');
      },
    },
  },
];
