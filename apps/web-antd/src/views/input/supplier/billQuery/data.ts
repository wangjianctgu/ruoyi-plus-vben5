import type { VbenFormSchema } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

/**
 * 查询表单配置
 */
export const querySchema = (): VbenFormSchema[] => [
  {
    component: 'Input',
    fieldName: 'fpdm',
    label: '发票代码',
  },
  {
    component: 'Input',
    fieldName: 'fphm',
    label: '发票号码',
  },
  {
    component: 'Input',
    fieldName: 'xsfmc',
    label: '销方名称',
  },
  {
    component: 'Input',
    fieldName: 'xsfnsrsbh',
    label: '销方识别号',
  },
  {
    component: 'Input',
    fieldName: 'gmfmc',
    label: '购方名称',
  },
  {
    component: 'Input',
    fieldName: 'gmfnsrsbh',
    label: '购方识别号',
  },
  {
    component: 'RangePicker',
    fieldName: 'kprqRange',
    label: '开票日期',
    componentProps: {
      format: 'YYYYMMDD',
      valueFormat: 'YYYYMMDD',
    },
  },
  {
    component: 'Input',
    fieldName: 'fpje',
    label: '发票金额',
  },
];

/**
 * 表格列配置
 */
export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60, fixed: 'left' },
  {
    field: 'fpdm',
    title: '发票代码',
    minWidth: 120,
  },
  {
    field: 'fphm',
    title: '发票号码',
    minWidth: 120,
  },
  {
    field: 'kprq',
    title: '开票日期',
    minWidth: 100,
  },
  {
    field: 'xsfmc',
    title: '销方名称',
    minWidth: 150,
  },
  {
    field: 'xsfnsrsbh',
    title: '销方识别号',
    minWidth: 140,
  },
  {
    field: 'gmfmc',
    title: '购方名称',
    minWidth: 150,
  },
  {
    field: 'gmfnsrsbh',
    title: '购方识别号',
    minWidth: 140,
  },
  {
    field: 'fpje',
    title: '发票金额',
    minWidth: 120,
  },
  {
    field: 'fpse',
    title: '发票税额',
    minWidth: 120,
  },
  {
    field: 'jshj',
    title: '价税合计',
    minWidth: 120,
  },
  {
    field: 'disStepId',
    title: '流程步骤ID',
    minWidth: 120,
  },
  {
    title: '操作',
    width: 120,
    fixed: 'right',
    slots: {
      default: 'action',
    },
  },
];

/**
 * 查看详情表单配置
 */
export const modalSchema = (): VbenFormSchema[] => [
  {
    component: 'Divider',
    label: '基本信息',
    fieldName: 'divider1',
    formItemClass: 'col-span-2',
  },
  {
    fieldName: 'fpdm',
    label: '发票代码',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'fphm',
    label: '发票号码',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'kprq',
    label: '开票日期',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'fpje',
    label: '发票金额',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'fpse',
    label: '发票税额',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'jshj',
    label: '价税合计',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'disStepId',
    label: '流程步骤ID',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    component: 'Divider',
    label: '销方信息',
    fieldName: 'divider2',
    formItemClass: 'col-span-2',
  },
  {
    fieldName: 'xsfmc',
    label: '销方名称',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'xsfnsrsbh',
    label: '销方识别号',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'xsfdzdh',
    label: '销方地址电话',
    component: 'Textarea',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'xsfyhzh',
    label: '销方银行账号',
    component: 'Textarea',
    componentProps: {
      disabled: true,
    },
  },
  {
    component: 'Divider',
    label: '购方信息',
    fieldName: 'divider3',
    formItemClass: 'col-span-2',
  },
  {
    fieldName: 'gmfmc',
    label: '购方名称',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'gmfnsrsbh',
    label: '购方识别号',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'gmfdzdh',
    label: '购方地址电话',
    component: 'Textarea',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'gmfyhzh',
    label: '购方银行账号',
    component: 'Textarea',
    componentProps: {
      disabled: true,
    },
  },
  {
    component: 'Divider',
    label: '备注信息',
    fieldName: 'divider4',
    formItemClass: 'col-span-2',
  },
  {
    fieldName: 'bz',
    label: '备注',
    component: 'Textarea',
    componentProps: {
      disabled: true,
    },
  },
];