import type { VbenFormSchema } from '@vben/common-ui';
import type { VxeGridPropTypes } from '#/adapter/vxe-table';
import { getDictOptions } from '#/utils/dict';
import { DictEnum } from '@vben/constants';
import { renderDict } from '#/utils/render';

export const querySchema = (): VbenFormSchema[] => [
  {
    fieldName: 'transCode',
    label: '交易编码',
    component: 'Input',
  },
  {
    fieldName: 'transName',
    label: '交易名称',
    component: 'Input',
  },
  {
    fieldName: 'transType',
    label: '交易类型',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_TRANS_TYPE),
    },
  },
  {
    fieldName: 'ledgerAccount',
    label: '会计科目',
    component: 'Input',
  },
  {
    fieldName: 'customerType',
    label: '购方客户类型',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_CUSTOMER_TYPE),
    },
  },
  {
    fieldName: 'ofFlag',
    label: '境内境外标识',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_OF_FLAG),
    },
  },
  {
    fieldName: 'taxpayerType',
    label: '纳税人类型',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_TAXPAYER_TYPE),
    },
  },
  {
    fieldName: 'taxpayerRule',
    label: '交易认定规则组',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_TAXPAYER_RULE),
    },
  },
  {
    fieldName: 'taxFlag',
    label: '含税标识',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_TAX_FLAG),
    },
  },
  {
    fieldName: 'taxRateCode',
    label: '税率种类',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_RATE_CODE),
    },
  },
  {
    fieldName: 'isSaleFlag',
    label: '是否视同销售',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_IS_SALE_FLAG),
    },
  },
  {
    fieldName: 'verifyStatus',
    label: '校验状态',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_VERIFY_STATUS),
    },
  },
  {
    fieldName: 'datastatus',
    label: '数据状态',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_DATASTATUS1),
    },
  },
];

export const modalSchema = (): VbenFormSchema[] => [
  {
    component: 'Input',
    dependencies: {
      show: () => false,
      triggerFields: [''],
    },
    fieldName: 'transRuleId',
  },
  {
    component: 'Divider',
    label: '认定条件',
    fieldName: 'divider1',
    formItemClass: 'col-span-2',
  },
  {
    fieldName: 'transCode',
    label: '交易编码',
    component: 'Input',
    rules: 'required',
  },
  {
    fieldName: 'ledgerAccount',
    label: '会计科目',
    component: 'Input',
  },
  {
    fieldName: 'loanFlag',
    label: '借贷标识',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_LOAN_FLAG),
      style: { width: '100%' },
    },
  },
  {
    fieldName: 'customerType',
    label: '购方客户类型',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_CUSTOMER_TYPE),
      style: { width: '100%' },
    },
  },
  {
    fieldName: 'ofFlag',
    label: '境内境外标识',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_OF_FLAG),
      style: { width: '100%' },
    },
  },
  {
    fieldName: 'taxpayerType',
    label: '纳税人类型',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_TAXPAYER_TYPE),
      style: { width: '100%' },
    },
  },

  {
    fieldName: 'taxpayerRule',
    label: '交易认定规则组',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_TAXPAYER_RULE),
      style: { width: '100%' },
    },
    rules: 'required',
  },
  {
    fieldName: 'remark',
    label: '备注',
    component: 'Textarea',
  },
  {
    component: 'Divider',
    label: '认定结果-涉税信息',
    fieldName: 'divider2',
    formItemClass: 'col-span-2',
  },

  {
    fieldName: 'incomeType',
    label: '收入类型',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_INCOME_TYPE),
      style: { width: '100%' },
    },
    rules: 'required',
  },
  {
    fieldName: 'taxFlag',
    label: '含税标识',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_TAX_FLAG),
      style: { width: '100%' },
    },
    rules: 'required',
  },
  {
    fieldName: 'taxRateCode',
    label: '税率种类',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_RATE_CODE),
      style: { width: '100%' },
    },
    rules: 'required',
  },

  {
    fieldName: 'isTaxationFlag',
    label: '是否计税',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_IS_TAXATION_FLAG),
      style: { width: '100%' },
    },
    rules: 'required',
  },
  {
    fieldName: 'taxationType',
    label: '计税方式',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_TAXATION_TYPE),
      style: { width: '100%' },
    },
    rules: 'required',
  },
  {
    fieldName: 'isAmtTaxFlag',
    label: '是否价税分离',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_IS_AMT_TAX_FLAG),
      style: { width: '100%' },
    },
    rules: 'required',
  },
  {
    fieldName: 'isLedgerFlag',
    label: '是否生成会计分录',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_IS_LEDGER_FLAG),
      style: { width: '100%' },
    },
    rules: 'required',
  },
  {
    fieldName: 'isSaleFlag',
    label: '是否视同销售',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_IS_SALE_FLAG),
      style: { width: '100%' },
    },
    rules: 'required',
  },
  {
    fieldName: 'isShareFlag',
    label: '是否享受优惠政策',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_IS_SHARE_FLAG),
      style: { width: '100%' },
    },
    rules: 'required',
  },
  {
    fieldName: 'shareContent',
    label: '优惠政策内容',
    component: 'Textarea',
  },
  {
    fieldName: 'shareTaxCode',
    label: '减免政策代码',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_SHARE_TAX_CODE),
      style: { width: '100%' },
    },
  },

  {
    component: 'Divider',
    label: '认定结果-开票信息',
    fieldName: 'divider3',
    formItemClass: 'col-span-2',
  },

  {
    fieldName: 'isUseFlag',
    label: '是否用于开票',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_IS_USE_FLAG),
      style: { width: '100%' },
    },
    rules: 'required',
  },
  {
    fieldName: 'fapiaoType',
    label: '发票类型',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_DIGITAL_FAPIAO_TYPE),
      style: { width: '100%' },
    },
    rules: 'required',
  },

  {
    fieldName: 'transName',
    label: '交易名称',
    component: 'Input',
    rules: 'required',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'transType',
    label: '交易类型',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_TRANS_TYPE),
      style: { width: '100%' },
      disabled: true,
    },
    rules: 'required',
  },
  {
    fieldName: 'ioFlag',
    label: '进销项标识',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_IO_FLAG),
      style: { width: '100%' },
      disabled: true,
    },
  },
  {
    fieldName: 'inputCodeNo',
    label: '分录代码编号',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    component: 'Input',
    fieldName: 'goodsId',
    label: '商品编号',
    componentProps: {
      disabled: true,
    },
  },
  {
    component: 'Input',
    fieldName: 'goodsName',
    label: '商品名称',
    componentProps: {
      disabled: true,
    },
  },
  {
    component: 'Input',
    fieldName: 'model',
    label: '规格型号',
    componentProps: {
      disabled: true,
    },
  },
  {
    component: 'Input',
    fieldName: 'unit',
    label: '单位',
    componentProps: {
      disabled: true,
    },
  },
  {
    component: 'Input',
    fieldName: 'price',
    label: '单价',
    componentProps: {
      disabled: true,
    },
  },
  {
    component: 'Input',
    fieldName: 'des',
    label: '说明',
    componentProps: {
      disabled: true,
    },
  },
  {
    component: 'Divider',
    label: '其他信息',
    fieldName: 'divider2',
    formItemClass: 'col-span-2',
  },
  {
    fieldName: 'dataSource',
    label: '数据来源',
    component: 'Select',
    formItemClass: 'col-span-2',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_DATA_SOURCE),
      style: { width: '43%' },
      disabled: true,
    },
  },
  {
    fieldName: 'verifyStatus',
    label: '校验状态',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_VERIFY_STATUS),
      style: { width: '100%' },
      disabled: true,
    },
  },
  {
    fieldName: 'verifyMsg',
    label: '校验结果信息',
    component: 'Textarea',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'datastatus',
    label: '数据状态',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_DATASTATUS1),
      style: { width: '100%' },
      disabled: true,
    },
  },
  {
    fieldName: 'checkReason',
    label: '审核拒绝原因',
    component: 'Textarea',
    componentProps: {
      disabled: true,
    },
  },
];

export const columns: VxeGridPropTypes.Columns = [
  { type: 'checkbox', width: 60, fixed: 'left' },
  {
    title: '校验状态',
    field: 'verifyStatus',
    minWidth: 120,
    fixed: 'left',
    slots: {
      default: ({ row }) => {
        return renderDict(row.verifyStatus, DictEnum.OUTPUT_VERIFY_STATUS);
      },
    },
  },
  {
    title: '数据状态',
    field: 'datastatus',
    minWidth: 120,
    fixed: 'left',
    slots: {
      default: ({ row }) => {
        return renderDict(row.datastatus, DictEnum.OUTPUT_DATASTATUS1);
      },
    },
  },
  {
    title: '交易规则ID',
    field: 'transRuleId',
    minWidth: 120,
    fixed: 'left',
  },
  {
    title: '交易编码',
    field: 'transCode',
    minWidth: 120,
    fixed: 'left',
  },
  {
    title: '交易名称',
    field: 'transName',
    minWidth: 200,
  },
  {
    title: '交易类型',
    field: 'transType',
    minWidth: 120,
    slots: {
      default: ({ row }) => {
        return renderDict(row.transType, DictEnum.OUTPUT_TRANS_TYPE);
      },
    },
  },

  {
    title: '是否用于开票',
    field: 'isUseFlag',
    minWidth: 100,
    slots: {
      default: ({ row }) => {
        return renderDict(row.isUseFlag, DictEnum.OUTPUT_IS_USE_FLAG);
      },
    },
  },

  {
    title: '发票种类',
    field: 'fapiaoType',
    minWidth: 100,
    slots: {
      default: ({ row }) => {
        return renderDict(row.fapiaoType, DictEnum.OUTPUT_DIGITAL_FAPIAO_TYPE);
      },
    },
  },
  {
    title: '含税标识',
    field: 'taxFlag',
    minWidth: 100,
    slots: {
      default: ({ row }) => {
        return renderDict(row.taxFlag, DictEnum.OUTPUT_TAX_FLAG);
      },
    },
  },
  {
    title: '税率种类',
    field: 'taxRateCode',
    minWidth: 100,
    slots: {
      default: ({ row }) => {
        return renderDict(row.taxRateCode, DictEnum.OUTPUT_RATE_CODE);
      },
    },
  },
  {
    title: '是否计税',
    field: 'isTaxationFlag',
    minWidth: 100,
    slots: {
      default: ({ row }) => {
        return renderDict(row.isTaxationFlag, DictEnum.OUTPUT_IS_TAXATION_FLAG);
      },
    },
  },
  {
    title: '计税方式',
    field: 'taxationType',
    minWidth: 100,
    slots: {
      default: ({ row }) => {
        return renderDict(row.taxationType, DictEnum.OUTPUT_TAXATION_TYPE);
      },
    },
  },
  {
    title: '是否视同销售',
    field: 'isSaleFlag',
    minWidth: 100,
    slots: {
      default: ({ row }) => {
        return renderDict(row.isSaleFlag, DictEnum.OUTPUT_IS_SALE_FLAG);
      },
    },
  },
  {
    title: '会计科目',
    field: 'ledgerAccount',
    minWidth: 120,
  },
  {
    title: '购方客户类型',
    field: 'customerType',
    minWidth: 120,
    slots: {
      default: ({ row }) => {
        return renderDict(row.customerType, DictEnum.OUTPUT_CUSTOMER_TYPE);
      },
    },
  },

  {
    title: '境内境外标识',
    field: 'ofFlag',
    minWidth: 120,
    slots: {
      default: ({ row }) => {
        return renderDict(row.ofFlag, DictEnum.OUTPUT_OF_FLAG);
      },
    },
  },
  {
    title: '纳税人类型',
    field: 'taxpayerType',
    minWidth: 120,
    slots: {
      default: ({ row }) => {
        return renderDict(row.taxpayerType, DictEnum.OUTPUT_TAXPAYER_TYPE);
      },
    },
  },
  {
    title: '交易认定规则组',
    field: 'taxpayerRule',
    minWidth: 120,
    slots: {
      default: ({ row }) => {
        return renderDict(row.taxpayerRule, DictEnum.OUTPUT_TAXPAYER_RULE);
      },
    },
  },
  {
    title: '借贷标识',
    field: 'loanFlag',
    minWidth: 100,
    slots: {
      default: ({ row }) => {
        return renderDict(row.loanFlag, DictEnum.OUTPUT_LOAN_FLAG);
      },
    },
  },
  {
    title: '收入类型',
    field: 'incomeType',
    minWidth: 100,
    slots: {
      default: ({ row }) => {
        return renderDict(row.incomeType, DictEnum.OUTPUT_INCOME_TYPE);
      },
    },
  },

  {
    title: '税率',
    field: 'taxRate',
    minWidth: 100,
  },

  {
    title: '是否价税分离',
    field: 'isAmtTaxFlag',
    minWidth: 100,
    slots: {
      default: ({ row }) => {
        return renderDict(row.isAmtTaxFlag, DictEnum.OUTPUT_IS_AMT_TAX_FLAG);
      },
    },
  },
  {
    title: '是否生成会计分录',
    field: 'isLedgerFlag',
    minWidth: 120,
    slots: {
      default: ({ row }) => {
        return renderDict(row.isLedgerFlag, DictEnum.OUTPUT_IS_LEDGER_FLAG);
      },
    },
  },

  {
    title: '是否享受优惠政策',
    field: 'isShareFlag',
    minWidth: 120,
    slots: {
      default: ({ row }) => {
        return renderDict(row.isShareFlag, DictEnum.OUTPUT_IS_SHARE_FLAG);
      },
    },
  },
  {
    title: '优惠政策内容',
    field: 'shareContent',
    minWidth: 150,
  },
  {
    title: '减免政策代码',
    field: 'shareTaxCode',
    minWidth: 120,
    slots: {
      default: ({ row }) => {
        return renderDict(row.shareTaxCode, DictEnum.OUTPUT_SHARE_TAX_CODE);
      },
    },
  },

  {
    title: '进销项标识',
    field: 'ioFlag',
    minWidth: 100,
    slots: {
      default: ({ row }) => {
        return renderDict(row.ioFlag, DictEnum.OUTPUT_IO_FLAG);
      },
    },
  },
  {
    title: '分录代码编号',
    field: 'inputCodeNo',
    minWidth: 120,
  },
  {
    title: '校验结果信息',
    field: 'verifyMsg',
    minWidth: 150,
  },
  {
    title: '审核拒绝原因',
    field: 'checkReason',
    minWidth: 150,
  },
  {
    title: '数据来源',
    field: 'dataSource',
    minWidth: 120,
    slots: {
      default: ({ row }) => {
        return renderDict(row.dataSource, DictEnum.OUTPUT_DATA_SOURCE);
      },
    },
  },
  {
    title: '创建者',
    field: 'createBy',
    minWidth: 120,
  },
  {
    title: '创建时间',
    field: 'createTime',
    minWidth: 150,
  },
  {
    title: '更新者',
    field: 'updateBy',
    minWidth: 120,
  },
  {
    title: '更新时间',
    field: 'updateTime',
    minWidth: 150,
  },
  {
    title: '备注',
    field: 'remark',
    minWidth: 150,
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
