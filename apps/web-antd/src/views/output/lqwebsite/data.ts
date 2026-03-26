import type { VbenFormSchema } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

export const querySchema = (): VbenFormSchema[] => [
  {
    component: 'Input',
    fieldName: 'baseUrl',
    label: '站点服务URL',
  },
  {
    component: 'Input',
    fieldName: 'serviceProviderPriority',
    label: '服务提供商',
  },
  {
    component: 'Input',
    fieldName: 'serviceProviderName',
    label: '服务提供商名称',
  },
  {
    component: 'DatePicker',
    fieldName: 'dataDatetime',
    label: 'Token时间',
    componentProps: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD',
      style: { width: '100%' },
    },
  },
];

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60, fixed: 'left' },
  { field: 'websiteId', title: '站点ID', minWidth: 100, fixed: 'left' },
  { field: 'baseUrl', title: '站点服务URL', minWidth: 220 },
  { field: 'serviceProviderPriority', title: '服务提供商', minWidth: 160 },
  { field: 'serviceProviderName', title: '服务提供商名称', minWidth: 160 },
  { field: 'accessToken', title: '访问令牌Token', minWidth: 180, showOverflow: 'tooltip' },
  { field: 'dataDatetime', title: 'Token时间', minWidth: 180 },
  { field: 'expiresin', title: '过期时间(秒)', minWidth: 120 },
  { field: 'appKey', title: '应用钥匙', minWidth: 160 },
  { field: 'appSecret', title: '应用密钥', minWidth: 180, showOverflow: 'tooltip' },
  { field: 'createTime', title: '创建时间', minWidth: 180 },
  { field: 'updateTime', title: '更新时间', minWidth: 180 },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    resizable: false,
    width: 'auto',
  },
];

export const modalSchema = (): VbenFormSchema[] => [
  {
    component: 'Input',
    fieldName: 'baseUrl',
    label: '站点服务URL',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'serviceProviderPriority',
    label: '服务提供商',
  },
  {
    component: 'Input',
    fieldName: 'serviceProviderName',
    label: '服务提供商名称',
  },
  {
    component: 'Input',
    fieldName: 'accessToken',
    label: '访问令牌Token',
  },
  {
    component: 'DatePicker',
    fieldName: 'dataDatetime',
    label: 'Token时间',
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
    label: '过期时间(秒)',
    componentProps: {
      precision: 0,
      min: 0,
      style: { width: '100%' },
    },
  },
  {
    component: 'Input',
    fieldName: 'appKey',
    label: '应用钥匙',
  },
  {
    component: 'Input',
    fieldName: 'appSecret',
    label: '应用密钥',
  },
];
