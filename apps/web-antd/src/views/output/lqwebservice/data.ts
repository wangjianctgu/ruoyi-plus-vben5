import type { VbenFormSchema } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';

export const querySchema = (): VbenFormSchema[] => [
  {
    component: 'Select',
    fieldName: 'serviceId',
    label: '接口ID',
    componentProps: {
      options: getDictOptions('dic_lq_service_id'),
    },
  },
  {
    component: 'Select',
    fieldName: 'serviceName',
    label: '接口名称',
    componentProps: {
      options: getDictOptions('dic_lq_service_name'),
    },
  },
  {
    component: 'Input',
    fieldName: 'websiteId',
    label: '站点ID',
  },
];

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60, fixed: 'left' },
  {
    field: 'serviceId',
    title: '接口ID',
    minWidth: 140,
    slots: {
      default: ({ row }) => renderDict(row.serviceId, 'dic_lq_service_id'),
    },
  },
  {
    field: 'serviceName',
    title: '接口名称',
    minWidth: 140,
    slots: {
      default: ({ row }) => renderDict(row.serviceName, 'dic_lq_service_name'),
    },
  },
  { field: 'serviceDes', title: '接口描述', minWidth: 180, showOverflow: 'tooltip' },
  {
    field: 'serviceRequestParams',
    title: '请求参数JSON案例',
    minWidth: 240,
    showOverflow: 'tooltip',
  },
  {
    field: 'serviceResponseSuccess',
    title: '响应成功JSON案例',
    minWidth: 240,
    showOverflow: 'tooltip',
  },
  {
    field: 'serviceResponseFail',
    title: '响应失败JSON案例',
    minWidth: 240,
    showOverflow: 'tooltip',
  },
  { field: 'logicId', title: '逻辑ID', minWidth: 120 },
  { field: 'websiteId', title: '站点ID', minWidth: 100 },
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
    component: 'Select',
    fieldName: 'serviceId',
    label: '接口ID',
    componentProps: {
      options: getDictOptions('dic_lq_service_id'),
    },
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'websiteId',
    label: '站点ID',
  },
  {
    component: 'Input',
    fieldName: 'logicId',
    label: '逻辑ID',
  },
  {
    component: 'Select',
    fieldName: 'serviceName',
    label: '接口名称',
    componentProps: {
      options: getDictOptions('dic_lq_service_name'),
    },
  },
  {
    component: 'Textarea',
    fieldName: 'serviceDes',
    label: '接口描述',
    formItemClass: 'col-span-2',
    componentProps: {
      rows: 2,
      maxlength: 200,
      showCount: true,
    },
  },
  {
    component: 'Textarea',
    fieldName: 'serviceRequestParams',
    label: '请求参数JSON案例',
    formItemClass: 'col-span-2',
    componentProps: {
      rows: 3,
      maxlength: 2000,
      showCount: true,
    },
  },
  {
    component: 'Textarea',
    fieldName: 'serviceResponseSuccess',
    label: '响应成功JSON案例',
    formItemClass: 'col-span-2',
    componentProps: {
      rows: 3,
      maxlength: 2000,
      showCount: true,
    },
  },
  {
    component: 'Textarea',
    fieldName: 'serviceResponseFail',
    label: '响应失败JSON案例',
    formItemClass: 'col-span-2',
    componentProps: {
      rows: 3,
      maxlength: 500,
      showCount: true,
    },
  },
];
