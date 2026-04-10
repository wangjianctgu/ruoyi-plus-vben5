import type { VbenFormSchema } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { renderDict } from '#/utils/render';

/**
 * 查询表单配置
 */
export const querySchema = (): VbenFormSchema[] => [
  {
    component: 'Input',
    fieldName: 'jylsh',
    label: '交易流水号',
  },
  {
    component: 'Input',
    fieldName: 'deptNo',
    label: '机构号',
  },
  {
    component: 'RangePicker',
    fieldName: 'transDate',
    label: '交易日期',
    componentProps: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD',
    },
  },
  {
    component: 'RangePicker',
    fieldName: 'incomeDate',
    label: '记账日期',
    componentProps: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD',
    },
  },
  {
    component: 'Input',
    fieldName: 'transCode',
    label: '交易编码',
  },
  {
    component: 'Input',
    fieldName: 'customerId',
    label: '客户编号',
  },
  {
    component: 'Input',
    fieldName: 'customerAcc',
    label: '客户账号',
  },
  {
    component: 'Select',
    fieldName: 'transCurr',
    componentProps: {
      options: [
        { label: '人民币', value: 'CNY' },
        { label: '美元', value: 'USD' },
        { label: '港元', value: 'HKD' },
      ],
    },
    label: '币种',
  },
  {
    component: 'Select',
    fieldName: 'incomeFlag',
    componentProps: {
      options: [
        { label: '计税', value: 'N' },
        { label: '收款', value: 'Y' },
      ],
    },
    label: '收款标识',
  },
  {
    component: 'Select',
    fieldName: 'flushFlag',
    componentProps: {
      options: [
        { label: '非冲正', value: 'N' },
        { label: '冲正', value: 'Y' },
      ],
    },
    label: '冲正标识',
  },
  {
    component: 'RangePicker',
    fieldName: 'dataDate',
    label: '数据日期',
    componentProps: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD',
    },
  },
];

/**
 * 表格列配置
 */
export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60, fixed: 'left' },
  {
    field: 'transId',
    title: 'ID',
    visible: false,
  },
  {
    field: 'jylsh',
    title: '交易流水号',
    fixed: 'left',
    minWidth: 130,
  },
  {
    field: 'deptNo',
    title: '机构号',
    minWidth: 50,
  },
  {
    field: 'transDate',
    title: '交易日期',
    minWidth: 100,
    sortable: true,
  },
  {
    field: 'incomeDate',
    title: '记账日期',
    minWidth: 100,
    sortable: true,
  },
  {
    field: 'transCode',
    title: '交易编码',
    minWidth: 100,
  },
  {
    field: 'customerId',
    title: '客户编号',
    minWidth: 100,
  },
  {
    field: 'customerAcc',
    title: '客户账号',
    minWidth: 100,
  },
  {
    field: 'transCurr',
    title: '币种',
    minWidth: 60,
    slots: {
      default: ({ row }) => {
        const currMap: Record<string, string> = {
          CNY: '人民币',
          USD: '美元',
          HKD: '港元',
        };
        return currMap[row.transCurr] || row.transCurr;
      },
    },
  },
  {
    field: 'sumAmtTaxCcy',
    title: '原币收入金额',
    minWidth: 90,
  },
  {
    field: 'sumAmtTax',
    title: '人民币收入金额',
    minWidth: 90,
  },
  {
    field: 'exchangeRate',
    title: '折算汇率',
    minWidth: 60,
  },
  {
    field: 'incomeFlag',
    title: '收款标识',
    minWidth: 60,
    slots: {
      default: ({ row }) => {
        const flagMap: Record<string, string> = {
          N: '计税',
          Y: '收款',
        };
        return flagMap[row.incomeFlag] || row.incomeFlag;
      },
    },
  },
  {
    field: 'flushFlag',
    title: '冲正标识',
    minWidth: 60,
    slots: {
      default: ({ row }) => {
        const flagMap: Record<string, string> = {
          N: '非冲正',
          Y: '冲正',
        };
        return flagMap[row.flushFlag] || row.flushFlag;
      },
    },
  },
  {
    field: 'dataDate',
    title: '数据日期',
    minWidth: 100,
    sortable: true,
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
 * 表单弹窗配置
 */
export const drawerSchema = (): VbenFormSchema[] => [
  {
    component: 'Input',
    fieldName: 'jylsh',
    label: '交易流水号',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'deptNo',
    label: '机构号',
  },
  {
    component: 'DatePicker',
    fieldName: 'transDate',
    label: '交易日期',
    componentProps: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD',
    },
  },
  {
    component: 'DatePicker',
    fieldName: 'incomeDate',
    label: '记账日期',
    componentProps: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD',
    },
  },
  {
    component: 'Input',
    fieldName: 'transCode',
    label: '交易编码',
  },
  {
    component: 'Input',
    fieldName: 'customerId',
    label: '客户编号',
  },
  {
    component: 'Input',
    fieldName: 'customerAcc',
    label: '客户账号',
  },
  {
    component: 'Select',
    fieldName: 'transCurr',
    componentProps: {
      options: [
        { label: '人民币', value: 'CNY' },
        { label: '美元', value: 'USD' },
        { label: '港元', value: 'HKD' },
      ],
    },
    label: '币种',
  },
  {
    component: 'Input',
    fieldName: 'sumAmtTaxCcy',
    label: '原币收入金额',
  },
  {
    component: 'Input',
    fieldName: 'sumAmtTax',
    label: '人民币收入金额',
  },
  {
    component: 'Input',
    fieldName: 'exchangeRate',
    label: '折算汇率',
  },
  {
    component: 'Select',
    fieldName: 'incomeFlag',
    componentProps: {
      options: [
        { label: '计税', value: 'N' },
        { label: '收款', value: 'Y' },
      ],
    },
    label: '收款标识',
  },
  {
    component: 'Select',
    fieldName: 'flushFlag',
    componentProps: {
      options: [
        { label: '非冲正', value: 'N' },
        { label: '冲正', value: 'Y' },
      ],
    },
    label: '冲正标识',
  },
  {
    component: 'DatePicker',
    fieldName: 'dataDate',
    label: '数据日期',
    rules: 'required',
    componentProps: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD',
    },
  },
  {
    component: 'Textarea',
    fieldName: 'remark',
    label: '备注',
  },
];