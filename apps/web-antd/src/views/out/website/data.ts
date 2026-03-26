import type { VbenFormSchema } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

export const querySchema = (): VbenFormSchema[] => [
  {
    component: 'Input',
    fieldName: 'baseUrl',
    label: 'Site URL',
  },
  {
    component: 'Input',
    fieldName: 'serviceProviderPriority',
    label: 'Provider',
  },
  {
    component: 'Input',
    fieldName: 'serviceProviderName',
    label: 'Provider Name',
  },
  {
    component: 'DatePicker',
    fieldName: 'dataDatetime',
    label: 'Token Time',
    componentProps: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD',
      style: { width: '100%' },
    },
  },
];

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60, fixed: 'left' },
  { field: 'twId', title: 'Site ID', minWidth: 100, fixed: 'left' },
  { field: 'baseUrl', title: 'Site URL', minWidth: 220 },
  { field: 'serviceProviderPriority', title: 'Provider', minWidth: 160 },
  { field: 'serviceProviderName', title: 'Provider Name', minWidth: 160 },
  { field: 'accessToken', title: 'Access Token', minWidth: 180, showOverflow: 'tooltip' },
  { field: 'dataDatetime', title: 'Token Time', minWidth: 180 },
  { field: 'expiresin', title: 'Expires(s)', minWidth: 120 },
  { field: 'appKey', title: 'App Key', minWidth: 160 },
  { field: 'appSecret', title: 'App Secret', minWidth: 180, showOverflow: 'tooltip' },
  { field: 'createTime', title: 'Create Time', minWidth: 180 },
  { field: 'updateTime', title: 'Update Time', minWidth: 180 },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: 'Action',
    resizable: false,
    width: 'auto',
  },
];

export const modalSchema = (): VbenFormSchema[] => [
  {
    component: 'Input',
    fieldName: 'baseUrl',
    label: 'Site URL',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'serviceProviderPriority',
    label: 'Provider',
  },
  {
    component: 'Input',
    fieldName: 'serviceProviderName',
    label: 'Provider Name',
  },
  {
    component: 'Input',
    fieldName: 'accessToken',
    label: 'Access Token',
  },
  {
    component: 'DatePicker',
    fieldName: 'dataDatetime',
    label: 'Token Time',
    componentProps: {
      format: 'YYYY-MM-DD HH:mm:ss',
      valueFormat: 'YYYY-MM-DD HH:mm:ss',
      showTime: true,
      style: { width: '100%' },
    },
  },
  {
    component: 'InputNumber',
    fieldName: 'expiresin',
    label: 'Expires(s)',
    componentProps: {
      precision: 0,
      min: 0,
      style: { width: '100%' },
    },
  },
  {
    component: 'Input',
    fieldName: 'appKey',
    label: 'App Key',
  },
  {
    component: 'Input',
    fieldName: 'appSecret',
    label: 'App Secret',
  },
];
