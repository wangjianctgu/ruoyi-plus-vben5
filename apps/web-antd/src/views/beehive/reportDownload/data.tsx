import type { FormSchema } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { getPopupContainer } from '@vben/utils';

import { renderDict } from '#/utils/render';
// import { useI18n } from '@vben/locales';

// We need to fetch report set options dynamically.
// In Vben5, we can use `api` property in schema, or load options in the component and pass them.
// Given the reference usage, we might want to just Define columns here and schemas.

// const { t } = useI18n();

export const searchFormSchema: FormSchema[] = [
  {
    fieldName: 'reportSetNo',
    label: '报文集',
    component: 'Select',
    formItemClass: 'md:col-span-2',
    componentProps: {
      getPopupContainer,
      placeholder: '请选择报文集',
      popupMatchSelectWidth: 720,
      options: [], // To be filled dynamically
      fieldNames: { label: 'displayLabel', value: 'reportSetNo' },
      showSearch: true,
      optionFilterProp: 'displayLabel',
      style: { width: '100%' },
    },
    required: true,
  },
  {
    fieldName: 'dataDate',
    label: '数据日期',
    component: 'DatePicker',
    componentProps: {
      placeholder: '请选择数据日期',
      valueFormat: 'YYYY-MM-DD',
      format: 'YYYY-MM-DD',
      style: { width: '100%' },
    },
    required: true,
  },
];

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60, align: 'center', fixed: 'left' },
  { type: 'seq', width: 60, title: '序号', align: 'center', fixed: 'left' },
  { field: 'reportNo', title: '报表编号', minWidth: 100, align: 'center' },
  { field: 'reportName', title: '报表名称', minWidth: 200, showOverflow: true },
  { field: 'instNo', title: '机构编号', minWidth: 100, align: 'center' },
  { field: 'deptName', title: '机构名称', minWidth: 150, showOverflow: true },
  {
    field: 'reportFreqence',
    title: '频度',
    minWidth: 80,
    align: 'center',
    slots: {
      default: ({ row }) => {
        return renderDict(row.reportFreqence, 'beehive_report_freqence');
      },
    },
  },
  { field: 'dataDate', title: '数据日期', minWidth: 120, align: 'center' },
  { field: 'reportSetNo', title: '报文集编号', minWidth: 120, align: 'center' },
  {
    field: 'reportSetName',
    title: '报文集名称',
    minWidth: 150,
    showOverflow: true,
  },
  {
    field: 'inputStatus',
    title: '状态',
    minWidth: 100,
    align: 'center',
    slots: {
      default: ({ row }) => {
        return renderDict(row.inputStatus, 'beehive_report_status');
      },
    },
  },
  {
    title: '操作',
    width: 200,
    fixed: 'right',
    align: 'center',
    slots: { default: 'action' },
  },
];
