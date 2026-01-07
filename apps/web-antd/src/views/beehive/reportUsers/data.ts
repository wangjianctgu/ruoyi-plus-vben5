import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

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
    component: 'Input',
    fieldName: 'fitechFiller',
    label: '填表人',
    componentProps: {
      placeholder: '请输入填表人',
    },
  },
  {
    component: 'Input',
    fieldName: 'fitechChecker',
    label: '复核人',
    componentProps: {
      placeholder: '请输入复核人',
    },
  },
  {
    component: 'Input',
    fieldName: 'fitechPrincipal',
    label: '负责人',
    componentProps: {
      placeholder: '请输入负责人',
    },
  },
];

/**
 * 表格列配置
 */
export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60 },
  {
    field: 'legalInstNo',
    title: '法人机构名称[编号]',
    minWidth: 180,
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
    field: 'reportNo',
    title: '报表编号',
    minWidth: 120,
    showOverflow: true,
  },
  {
    field: 'reportName',
    title: '报表名称',
    minWidth: 150,
    showOverflow: true,
  },
  {
    field: 'fitechFiller',
    title: '填表人',
    minWidth: 100,
    showOverflow: true,
  },
  {
    field: 'fitechChecker',
    title: '复核人',
    minWidth: 100,
    showOverflow: true,
  },
  {
    field: 'fitechPrincipal',
    title: '负责人',
    minWidth: 100,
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
    fieldName: 'bruId',
    label: 'bruId',
  },
  {
    component: 'Input',
    fieldName: 'legalInstNo',
    label: '法人机构编号',
    rules: 'required',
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
    fieldName: 'instNo',
    label: '机构编号',
    rules: 'required',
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
    component: 'Input',
    fieldName: 'reportNo',
    label: '报表编号',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'reportName',
    label: '报表名称',
    componentProps: {
      disabled: true,
    },
  },
  {
    component: 'Input',
    fieldName: 'fitechFiller',
    label: '填表人',
  },
  {
    component: 'Input',
    fieldName: 'fitechChecker',
    label: '复核人',
  },
  {
    component: 'Input',
    fieldName: 'fitechPrincipal',
    label: '负责人',
  },
  {
    component: 'Textarea',
    fieldName: 'remark',
    formItemClass: 'items-start',
    label: '备注',
  },
];
