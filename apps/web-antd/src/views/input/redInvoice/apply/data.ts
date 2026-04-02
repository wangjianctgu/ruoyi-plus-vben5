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
  { field: 'billCode', minWidth: 140, showOverflow: true, title: '发票代码' },
  { field: 'billNo', minWidth: 140, showOverflow: true, title: '发票号码' },
  {
    field: 'paperBillNo',
    minWidth: 160,
    showOverflow: true,
    title: '纸质发票号码',
  },
  { field: 'billDate', minWidth: 140, showOverflow: true, title: '开票日期' },
  {
    field: 'sellerTaxno',
    minWidth: 180,
    showOverflow: true,
    title: '销方税号',
  },
  {
    field: 'sellerName',
    minWidth: 180,
    showOverflow: true,
    title: '销方名称',
  },
  {
    field: 'buyerTaxno',
    minWidth: 180,
    showOverflow: true,
    title: '购方税号',
  },
  { field: 'buyerName', minWidth: 180, showOverflow: true, title: '购方名称' },
  { field: 'amountIncome', minWidth: 120, title: '金额' },
  { field: 'amountTax', minWidth: 120, title: '税额' },
  { field: 'taxRate', minWidth: 100, title: '税率' },
  { field: 'amountTotal', minWidth: 120, title: '价税合计' },
  { field: 'billType', minWidth: 140, showOverflow: true, title: '发票类型' },
  {
    field: 'accountStatus',
    minWidth: 120,
    showOverflow: true,
    title: '入账状态',
  },
  {
    field: 'chosenStatus',
    minWidth: 120,
    showOverflow: true,
    title: '勾选状态',
  },
  { field: 'dataSource', minWidth: 140, showOverflow: true, title: '数据来源' },
];
