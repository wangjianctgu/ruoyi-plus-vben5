import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'billCode',
    label: '发票代码',
  },
  {
    component: 'Input',
    fieldName: 'billNo',
    label: '发票号码',
  },
  {
    component: 'Input',
    fieldName: 'sellerName',
    label: '销方名称',
  },
  {
    component: 'Input',
    fieldName: 'buyerName',
    label: '购方名称',
  },
];

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 50, fixed: 'left' },
  { field: 'fpdm', minWidth: 140, showOverflow: true, title: '发票代码' },
  { field: 'fphm', minWidth: 140, showOverflow: true, title: '发票号码' },
  {
    field: 'zzfphm',
    minWidth: 160,
    showOverflow: true,
    title: '纸质发票号码',
  },
  { field: 'kprq', minWidth: 140, showOverflow: true, title: '开票日期' },
  {
    field: 'xsfnsrsbh',
    minWidth: 180,
    showOverflow: true,
    title: '销方税号',
  },
  {
    field: 'xsfmc',
    minWidth: 180,
    showOverflow: true,
    title: '销方名称',
  },
  {
    field: 'gmfnsrsbh',
    minWidth: 180,
    showOverflow: true,
    title: '购方税号',
  },
  { field: 'gmfmc', minWidth: 180, showOverflow: true, title: '购方名称' },
  { field: 'je', minWidth: 120, title: '金额' },
  { field: 'se', minWidth: 120, title: '税额' },
  { field: 'slv', minWidth: 100, title: '税率' },
  { field: 'jshj', minWidth: 120, title: '价税合计' },
  { field: 'fplx', minWidth: 140, showOverflow: true, title: '发票类型' },
  {
    field: 'rzzt',
    minWidth: 120,
    showOverflow: true,
    title: '入账状态',
  },
  {
    field: 'gxzt',
    minWidth: 120,
    showOverflow: true,
    title: '勾选状态',
  },
  { field: 'billsource', minWidth: 140, showOverflow: true, title: '数据来源' },
];
