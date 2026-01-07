import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { getPopupContainer } from '@vben/utils';

import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';

/**
 * 查询表单配置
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
    fieldName: 'legalPersonCode',
    label: '法人代码',
    componentProps: {
      placeholder: '请输入法人代码',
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
];

/**
 * 表格列配置
 */
export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60 },
  {
    field: 'legalInstNo',
    title: '法人机构编号',
    minWidth: 120,
    showOverflow: true,
  },
  {
    field: 'legalInstName',
    title: '法人机构名称',
    minWidth: 140,
    showOverflow: true,
  },
  {
    field: 'legalPersonCode',
    title: '法人代码',
    minWidth: 120,
    showOverflow: true,
  },
  {
    field: 'instNo',
    title: '机构编号',
    minWidth: 120,
    showOverflow: true,
  },
  {
    field: 'instName',
    title: '机构名称',
    minWidth: 140,
    showOverflow: true,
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
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    resizable: false,
    width: 'auto',
  },
];

/**
 * 抽屉表单配置
 */
export const drawerSchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    dependencies: {
      show: () => false,
      triggerFields: [''],
    },
    fieldName: 'bfrId',
    label: 'bfrId',
  },
  {
    component: 'Input',
    fieldName: 'legalInstNo',
    label: '法人机构编号',
    componentProps: {
      disabled: true,
    },
  },
  {
    component: 'Input',
    fieldName: 'legalInstName',
    label: '法人机构名称',
    componentProps: {
      disabled: true,
    },
  },
  {
    component: 'Input',
    fieldName: 'legalPersonCode',
    label: '法人代码',
    componentProps: {
      disabled: true,
    },
  },
  {
    component: 'Input',
    fieldName: 'instNo',
    label: '机构编号',
    componentProps: {
      disabled: true,
    },
  },
  {
    component: 'Input',
    fieldName: 'instName',
    label: '机构名称',
    componentProps: {
      disabled: true,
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
    rules: 'selectRequired',
  },
  {
    component: 'Textarea',
    fieldName: 'remark',
    formItemClass: 'items-start',
    label: '备注',
  },
];
