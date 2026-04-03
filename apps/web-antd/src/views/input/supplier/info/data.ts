import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { getPopupContainer } from '@vben/utils';

import { renderDict } from '#/utils/render';

/**
 * 查询表单配置
 */
export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'instSmpName',
    label: '机构简称',
    componentProps: {
      placeholder: '请输入机构简称',
    },
  },
  {
    component: 'Input',
    fieldName: 'taxNo',
    label: '纳税人识别号',
    componentProps: {
      placeholder: '请输入纳税人识别号',
    },
  },
  {
    component: 'Input',
    fieldName: 'suppTaxNo',
    label: '供应商税号',
    componentProps: {
      placeholder: '请输入供应商税号',
    },
  },
  {
    component: 'Select',
    fieldName: 'status',
    label: '状态',
    componentProps: {
      getPopupContainer,
      options: [
        { label: '正常', value: '1' },
        { label: '禁用', value: '0' },
      ],
      placeholder: '请选择状态',
      allowClear: true,
    },
  },
];

/**
 * 表格列配置
 */
export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60 },
  {
    field: 'instSmpName',
    title: '机构简称',
    minWidth: 150,
    showOverflow: true,
  },
  {
    field: 'taxNo',
    title: '纳税人识别号',
    minWidth: 180,
    showOverflow: true,
  },
  {
    field: 'suppTaxNo',
    title: '供应商税号',
    minWidth: 180,
    showOverflow: true,
  },
  {
    field: 'addressandphone',
    title: '联系地址电话',
    minWidth: 200,
    showOverflow: true,
  },
  {
    field: 'bankandaccount',
    title: '开户银行账号',
    minWidth: 180,
    showOverflow: true,
  },
  {
    field: 'status',
    title: '状态',
    minWidth: 80,
    slots: {
      default: ({ row }) => {
        const statusMap: Record<string, string> = {
          '0': '禁用',
          '1': '正常',
        };
        return statusMap[row.status] || row.status;
      },
    },
  },
  {
    field: 'disBankId',
    title: '银行ID',
    minWidth: 120,
    showOverflow: true,
  },
  {
    field: 'disDataDate',
    title: '数据日期',
    minWidth: 120,
    showOverflow: true,
  },
  {
    field: 'remark',
    title: '备注',
    minWidth: 150,
    showOverflow: true,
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
    fieldName: 'id',
    label: 'id',
  },
  {
    component: 'Input',
    fieldName: 'instSmpName',
    label: '机构简称',
    componentProps: {
      placeholder: '请输入机构简称',
    },
  },
  {
    component: 'Input',
    fieldName: 'taxNo',
    label: '纳税人识别号',
    componentProps: {
      placeholder: '请输入纳税人识别号',
    },
  },
  {
    component: 'Input',
    fieldName: 'addressandphone',
    label: '联系地址电话',
    componentProps: {
      placeholder: '请输入联系地址电话',
    },
  },
  {
    component: 'Input',
    fieldName: 'bankandaccount',
    label: '开户银行账号',
    componentProps: {
      placeholder: '请输入开户银行账号',
    },
  },
  {
    component: 'Input',
    fieldName: 'suppTaxNo',
    label: '供应商税号',
    componentProps: {
      placeholder: '请输入供应商税号',
    },
  },
  {
    component: 'Select',
    fieldName: 'status',
    label: '状态',
    componentProps: {
      getPopupContainer,
      options: [
        { label: '正常', value: '1' },
        { label: '禁用', value: '0' },
      ],
      placeholder: '请选择状态',
    },
  },
  {
    component: 'Input',
    fieldName: 'reserved1',
    label: '保留1',
    componentProps: {
      placeholder: '请输入保留1',
    },
  },
  {
    component: 'Input',
    fieldName: 'reserved2',
    label: '保留2',
    componentProps: {
      placeholder: '请输入保留2',
    },
  },
  {
    component: 'Input',
    fieldName: 'reserved3',
    label: '保留3',
    componentProps: {
      placeholder: '请输入保留3',
    },
  },
  {
    component: 'Input',
    fieldName: 'reserved4',
    label: '保留4',
    componentProps: {
      placeholder: '请输入保留4',
    },
  },
  {
    component: 'Input',
    fieldName: 'reserved5',
    label: '保留5',
    componentProps: {
      placeholder: '请输入保留5',
    },
  },
  {
    component: 'Input',
    fieldName: 'disBankId',
    label: '银行ID',
    componentProps: {
      placeholder: '请输入银行ID',
    },
  },
  {
    component: 'Input',
    fieldName: 'disDataDate',
    label: '数据日期',
    componentProps: {
      placeholder: '请输入数据日期',
    },
  },
  {
    component: 'Textarea',
    fieldName: 'remark',
    formItemClass: 'items-start',
    label: '备注',
  },
];