import type { VbenFormSchema } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';

/**
 * 查询表单配置
 */
export const querySchema = (): VbenFormSchema[] => [
  {
    component: 'Input',
    fieldName: 'deptNo',
    label: '机构号',
  },
  {
    component: 'Input',
    fieldName: 'custNo',
    label: '客户编号',
  },
  {
    component: 'Input',
    fieldName: 'customerName',
    label: '客户名称',
  },
  {
    component: 'Select',
    fieldName: 'customerType',
    componentProps: {
      options: [
        { label: '金融机构', value: 'BANK' },
        { label: '个人', value: 'INDIVIDUAL' },
        { label: '非金融机构/公司', value: 'CORPORATE' },
      ],
    },
    label: '购方客户类型',
  },
  {
    component: 'Select',
    fieldName: 'taxpayerType',
    componentProps: {
      options: [
        { label: '一般纳税人', value: 'G' },
        { label: '小规模纳税人', value: 'S' },
        { label: '个体纳税人', value: 'I' },
        { label: '其他', value: 'O' },
      ],
    },
    label: '纳税人类型',
  },
  {
    component: 'Input',
    fieldName: 'customerTaxno',
    label: '纳税人识别号',
  },
  {
    component: 'Input',
    fieldName: 'customerTaxbank',
    label: '纳税人开户行',
  },
  {
    component: 'Select',
    fieldName: 'ofFlag',
    componentProps: {
      options: [
        { label: '境内', value: 'O' },
        { label: '境外', value: 'F' },
      ],
    },
    label: '境内境外标识',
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
    field: 'custId',
    title: 'ID',
    visible: false,
  },
  {
    field: 'deptNo',
    title: '机构号',
    fixed: 'left',
    minWidth: 80,
  },
  {
    field: 'custNo',
    title: '客户编号',
    fixed: 'left',
    minWidth: 120,
    sortable: true,
  },
  {
    field: 'customerName',
    title: '客户名称',
    fixed: 'left',
    minWidth: 120,
  },
  {
    field: 'customerType',
    title: '购方客户类型',
    minWidth: 120,
    slots: {
      default: ({ row }) => {
        const typeMap: Record<string, string> = {
          BANK: '金融机构',
          INDIVIDUAL: '个人',
          CORPORATE: '非金融机构/公司',
        };
        return typeMap[row.customerType] || row.customerType;
      },
    },
  },
  {
    field: 'customerAddress',
    title: '客户地址',
    minWidth: 200,
  },
  {
    field: 'customerPhone',
    title: '客户电话',
    minWidth: 120,
  },
  {
    field: 'customerTaxno',
    title: '纳税人识别号',
    minWidth: 120,
  },
  {
    field: 'taxpayerType',
    title: '纳税人类型',
    minWidth: 100,
    slots: {
      default: ({ row }) => {
        const typeMap: Record<string, string> = {
          G: '一般纳税人',
          S: '小规模纳税人',
          I: '个体纳税人',
          O: '其他',
        };
        return typeMap[row.taxpayerType] || row.taxpayerType;
      },
    },
  },
  {
    field: 'customerTaxbank',
    title: '纳税人开户行',
    minWidth: 120,
  },
  {
    field: 'customerTaxaccount',
    title: '开户行账号',
    minWidth: 150,
  },
  {
    field: 'ofFlag',
    title: '境内外标识',
    minWidth: 80,
    slots: {
      default: ({ row }) => {
        const flagMap: Record<string, string> = {
          O: '境内',
          F: '境外',
        };
        return flagMap[row.ofFlag] || row.ofFlag;
      },
    },
  },
  {
    field: 'dataDate',
    title: '数据日期',
    minWidth: 120,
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
    component: 'Divider',
    label: '银行客户信息',
    fieldName: 'divider1',
    formItemClass: 'col-span-2',
  },
  {
    component: 'Input',
    fieldName: 'deptNo',
    label: '机构号',
  },
  {
    component: 'Input',
    fieldName: 'custNo',
    label: '客户编号',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'customerName',
    label: '客户名称',
    rules: 'required',
  },
  {
    component: 'Select',
    fieldName: 'customerType',
    componentProps: {
      options: [
        { label: '金融机构', value: 'BANK' },
        { label: '个人', value: 'INDIVIDUAL' },
        { label: '非金融机构/公司', value: 'CORPORATE' },
      ],
    },
    label: '购方客户类型',
  },
  {
    component: 'Input',
    fieldName: 'customerAddress',
    label: '客户地址',
  },
  {
    component: 'Input',
    fieldName: 'customerPhone',
    label: '客户电话',
  },
  {
    component: 'Divider',
    label: '银行客户纳税人信息',
    fieldName: 'divider2',
    formItemClass: 'col-span-2',
  },
  {
    component: 'Input',
    fieldName: 'customerTaxno',
    label: '纳税人识别号',
  },
  {
    component: 'Select',
    fieldName: 'taxpayerType',
    componentProps: {
      options: [
        { label: '一般纳税人', value: 'G' },
        { label: '小规模纳税人', value: 'S' },
        { label: '个体纳税人', value: 'I' },
        { label: '其他', value: 'O' },
      ],
    },
    label: '纳税人类型',
  },
  {
    component: 'Input',
    fieldName: 'customerTaxbank',
    label: '纳税人开户行',
  },
  {
    component: 'Input',
    fieldName: 'customerTaxaccount',
    label: '开户行账号',
  },
  {
    component: 'Select',
    fieldName: 'ofFlag',
    componentProps: {
      options: [
        { label: '境内', value: 'O' },
        { label: '境外', value: 'F' },
      ],
    },
    label: '境内境外标识',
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