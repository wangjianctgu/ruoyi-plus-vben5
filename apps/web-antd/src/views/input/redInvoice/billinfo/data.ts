import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';
import type { InputBillInfo } from '#/api/input/redInvoice/billinfo/model';

import { getPopupContainer } from '@vben/utils';

type OptionItem = {
  label: string;
  value: string;
};

type FieldMeta = {
  component?: 'Input' | 'InputNumber' | 'Select' | 'Textarea';
  componentProps?: Record<string, any>;
  fieldName: keyof InputBillInfo | string;
  formItemClass?: string;
  label: string;
  options?: OptionItem[];
  placeholder?: string;
  required?: boolean;
};

const billStatusOptions: OptionItem[] = [
  { label: '正常', value: '0' },
  { label: '失控', value: '1' },
  { label: '作废', value: '2' },
  { label: '红冲', value: '3' },
  { label: '异常', value: '4' },
];

const checkStatusOptions: OptionItem[] = [
  { label: '未查验', value: '1' },
  { label: '查验成功', value: '2' },
  { label: '查验失败', value: '3' },
];

const collectTypeOptions: OptionItem[] = [
  { label: '手工录入', value: '1' },
  { label: 'Excel 导入', value: '2' },
  { label: 'PDF 导入', value: '3' },
  { label: '二维码图片导入', value: '4' },
  { label: '扫描枪采集', value: '5' },
  { label: '扫描仪采集', value: '6' },
  { label: '底账下载', value: '7' },
  { label: 'WebService 推送', value: '8' },
  { label: 'OCR 读取', value: '10' },
];

const yesNoOptions: OptionItem[] = [
  { label: '否', value: '0' },
  { label: '是', value: '1' },
];

const chosenStatusOptions: OptionItem[] = [
  { label: '未勾选', value: '0' },
  { label: '已勾选', value: '1' },
];

const deductionStatusOptions: OptionItem[] = [
  { label: '未抵扣', value: '0' },
  { label: '已抵扣', value: '10' },
  { label: '待抵扣', value: '15' },
];

const collectPaperOptions: OptionItem[] = [
  { label: '未入库', value: '0' },
  { label: '已入库', value: '1' },
  { label: '已退还', value: '2' },
];

function optionLabel(value?: string, options?: OptionItem[]) {
  if (!value) {
    return '-';
  }
  return options?.find((item) => item.value === value)?.label ?? value;
}

function buildField(meta: FieldMeta) {
  const component = meta.component ?? 'Input';
  const schema: Record<string, any> = {
    component,
    fieldName: meta.fieldName,
    label: meta.label,
  };

  if (meta.formItemClass) {
    schema.formItemClass = meta.formItemClass;
  }

  if (meta.required) {
    schema.rules = component === 'Select' ? 'selectRequired' : 'required';
  }

  if (component === 'Select') {
    schema.componentProps = {
      allowClear: true,
      getPopupContainer,
      options: meta.options ?? [],
      placeholder: meta.placeholder ?? `请选择${meta.label}`,
      showSearch: true,
      ...meta.componentProps,
    };
    return schema;
  }

  if (component === 'Textarea') {
    schema.componentProps = {
      placeholder: meta.placeholder ?? `请输入${meta.label}`,
      rows: 3,
      ...meta.componentProps,
    };
    schema.formItemClass = meta.formItemClass ?? 'col-span-2';
    return schema;
  }

  if (component === 'InputNumber') {
    schema.componentProps = {
      class: 'w-full',
      controls: false,
      min: 0,
      placeholder: meta.placeholder ?? `请输入${meta.label}`,
      ...meta.componentProps,
    };
    return schema;
  }

  schema.componentProps = {
    placeholder: meta.placeholder ?? `请输入${meta.label}`,
    ...meta.componentProps,
  };
  return schema;
}

function buildGroup(title: string, key: string, fields: FieldMeta[]) {
  return [
    {
      component: 'Divider',
      fieldName: `${key}Divider`,
      formItemClass: 'col-span-2',
      label: title,
    },
    ...fields.map(buildField),
  ];
}

const basicFields: FieldMeta[] = [
  {
    fieldName: 'billId',
    label: '票据ID',
    placeholder: '留空时系统尝试按代码+号码+类型生成',
  },
  { fieldName: 'billCode', label: '发票代码' },
  { fieldName: 'billNo', label: '发票号码', required: true },
  { fieldName: 'billDate', label: '开票日期', required: true, placeholder: 'YYYYMMDD' },
  { fieldName: 'billType', label: '发票类型', required: true },
  {
    component: 'Select',
    fieldName: 'billSatatus',
    label: '发票状态',
    options: billStatusOptions,
  },
  {
    component: 'Select',
    fieldName: 'checkStatus',
    label: '查验状态',
    options: checkStatusOptions,
  },
  { fieldName: 'checkNo', label: '校验码' },
  { fieldName: 'machineNo', label: '机器编号' },
  { fieldName: 'useName', label: '用途名称' },
  { fieldName: 'billProject', label: '项目标识' },
  { fieldName: 'expno', label: '报销单号' },
];

const buyerFields: FieldMeta[] = [
  { fieldName: 'buyerTaxno', label: '购方税号' },
  { fieldName: 'buyerName', label: '购方名称' },
  { fieldName: 'buyerAddpho', label: '购方地址电话' },
  { fieldName: 'buyerBankAccount', label: '购方开户行账号' },
  { fieldName: 'buyerInstid', label: '购方机构号' },
];

const sellerFields: FieldMeta[] = [
  { fieldName: 'sellerTaxno', label: '销方税号' },
  { fieldName: 'sellerName', label: '销方名称' },
  { fieldName: 'sellerAddpho', label: '销方地址电话' },
  { fieldName: 'sellerBankAccount', label: '销方开户行账号' },
  {
    component: 'Select',
    fieldName: 'sellerBlacklistyn',
    label: '销方黑名单',
    options: yesNoOptions,
  },
];

const amountFields: FieldMeta[] = [
  { component: 'InputNumber', componentProps: { precision: 2 }, fieldName: 'amountIncome', label: '收入金额' },
  { component: 'InputNumber', componentProps: { precision: 2 }, fieldName: 'amountTax', label: '税额' },
  { component: 'InputNumber', componentProps: { precision: 2 }, fieldName: 'amountTotal', label: '价税合计' },
  { component: 'InputNumber', componentProps: { precision: 2 }, fieldName: 'transferoutputTaxamount', label: '转出税额合计' },
  { component: 'InputNumber', componentProps: { precision: 2 }, fieldName: 'transferoutputRemain', label: '剩余可抵扣金额' },
  { component: 'InputNumber', componentProps: { precision: 3 }, fieldName: 'transferOutputRate', label: '转出比例' },
  { component: 'InputNumber', componentProps: { precision: 2 }, fieldName: 'preTransferoutputAmount', label: '转出前金额' },
  { component: 'InputNumber', componentProps: { precision: 2 }, fieldName: 'taxTransferoutputAmount', label: '转出税额' },
  { fieldName: 'remarkTotal', label: '含印花税合计' },
  { fieldName: 'isBalance', label: '票面差额' },
];

const collectAuthFields: FieldMeta[] = [
  {
    component: 'Select',
    fieldName: 'collectType',
    label: '采集方式',
    options: collectTypeOptions,
  },
  { fieldName: 'collectDate', label: '采集时间', placeholder: 'YYYYMMDD' },
  { fieldName: 'creater', label: '采集人' },
  {
    component: 'Select',
    fieldName: 'originalAccount',
    label: '底账标识',
    options: yesNoOptions,
  },
  { fieldName: 'originalGetDate', label: '底账获取时间', placeholder: 'YYYYMMDD' },
  {
    component: 'Select',
    fieldName: 'chosenStatus',
    label: '勾选状态',
    options: chosenStatusOptions,
  },
  { fieldName: 'chosenDate', label: '勾选日期', placeholder: 'YYYYMMDD' },
  {
    component: 'Select',
    fieldName: 'preChosenStatus',
    label: '预勾选状态',
    options: chosenStatusOptions,
  },
  {
    component: 'Select',
    fieldName: 'authenticationStatus',
    label: '认证状态',
    options: chosenStatusOptions,
  },
  { fieldName: 'authenticationDate', label: '认证日期', placeholder: 'YYYYMMDD' },
  { fieldName: 'authenticationMonth', label: '认证月份', placeholder: 'YYYYMM' },
  { fieldName: 'authenticationNo', label: '身份验证' },
  {
    component: 'Select',
    fieldName: 'scanFlag',
    label: '扫描认证',
    options: yesNoOptions,
  },
  { fieldName: 'deductionDeadline', label: '最晚认证日期', placeholder: 'YYYYMMDD' },
];

const transferDeductionFields: FieldMeta[] = [
  { fieldName: 'transferoutputStatus', label: '转出状态' },
  { fieldName: 'transferoutputApplyer', label: '转出申请人' },
  { fieldName: 'transferoutputApplyTime', label: '转出申请时间' },
  {
    component: 'Textarea',
    fieldName: 'transferoutputReason',
    label: '转出原因',
  },
  { fieldName: 'transferoutputConfirmer', label: '转出确认人' },
  { fieldName: 'transferoutputDate', label: '转出日期', placeholder: 'YYYYMMDD' },
  {
    component: 'Select',
    fieldName: 'deductionStatus',
    label: '抵扣状态',
    options: deductionStatusOptions,
  },
  { fieldName: 'deductionConfirmer', label: '抵扣执行人' },
  { fieldName: 'deductionDate', label: '抵扣日期', placeholder: 'YYYYMMDD' },
  { fieldName: 'taxdeductibledate', label: '税局确认抵扣日期', placeholder: 'YYYYMMDD' },
  {
    component: 'Select',
    fieldName: 'importSource',
    label: '导入来源',
    options: yesNoOptions,
  },
];

const checkCompareFields: FieldMeta[] = [
  { fieldName: 'checkedLatestTime', label: '最近查验时间' },
  { component: 'InputNumber', fieldName: 'checkedLatestNo', label: '最近查验次数' },
  { fieldName: 'checkedFailureReason', label: '查验失败原因' },
  { fieldName: 'checkedMaker', label: '查验人' },
  { fieldName: 'checkedChecker', label: '查验审核人' },
  { fieldName: 'checkedCheckDate', label: '查验审核时间' },
  { fieldName: 'checkedCheckResult', label: '查验审核结果' },
  {
    component: 'Textarea',
    fieldName: 'checkedByReason',
    label: '审核原因',
  },
  { fieldName: 'comparStatus', label: '比对结果' },
  {
    component: 'Textarea',
    fieldName: 'comparReason',
    label: '比对原因',
  },
  { fieldName: 'checkmethod', label: '检查方法' },
];

const attachmentFields: FieldMeta[] = [
  {
    component: 'Select',
    fieldName: 'collectPaper',
    label: '纸票状态',
    options: collectPaperOptions,
  },
  { fieldName: 'collectReturn', label: '纸票退还日期', placeholder: 'YYYYMMDD' },
  { fieldName: 'ocrBatchno', label: 'OCR 批次号' },
  { fieldName: 'picPath', label: '影像地址' },
  {
    component: 'Select',
    fieldName: 'picDeleted',
    label: '影像删除标识',
    options: yesNoOptions,
  },
  { fieldName: 'picCreateDate', label: '影像创建时间' },
  { fieldName: 'contractNumber', label: '合同编号' },
  { fieldName: 'voucherno', label: '凭证编号' },
  { fieldName: 'imgname', label: '图像名称' },
  { fieldName: 'attachmentId', label: '附件标识' },
  { fieldName: 'imgpath', label: '图片路径' },
];

const extraFields: FieldMeta[] = [
  { fieldName: 'remarkStamps', label: '印花税' },
  {
    component: 'Textarea',
    fieldName: 'remarkFreightticket',
    label: '货票号',
  },
  { fieldName: 'deptcode', label: '机构代码' },
  { fieldName: 'indexno', label: '序号' },
  { fieldName: 'deleteFlage', label: '删除标识' },
  { fieldName: 'comcode', label: '公司代码' },
  { fieldName: 'iesid', label: '统一社会信用代码' },
  { fieldName: 'userid', label: '用户ID' },
  { fieldName: 'tenantId', label: '租户编号' },
  {
    component: 'Textarea',
    fieldName: 'remark',
    label: '备注',
  },
];

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'billId',
    label: '票据ID',
  },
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
    component: 'RangePicker',
    fieldName: 'billDateRange',
    label: '开票日期',
    componentProps: {
      valueFormat: 'YYYYMMDD',
    },
  },
  {
    component: 'Input',
    fieldName: 'billType',
    label: '发票类型',
  },
  {
    component: 'Select',
    fieldName: 'billSatatus',
    label: '发票状态',
    componentProps: {
      allowClear: true,
      getPopupContainer,
      options: billStatusOptions,
    },
  },
  {
    component: 'Select',
    fieldName: 'checkStatus',
    label: '查验状态',
    componentProps: {
      allowClear: true,
      getPopupContainer,
      options: checkStatusOptions,
    },
  },
  {
    component: 'Input',
    fieldName: 'buyerTaxno',
    label: '购方税号',
  },
  {
    component: 'Input',
    fieldName: 'buyerName',
    label: '购方名称',
  },
  {
    component: 'Input',
    fieldName: 'sellerTaxno',
    label: '销方税号',
  },
  {
    component: 'Input',
    fieldName: 'sellerName',
    label: '销方名称',
  },
  {
    component: 'Select',
    fieldName: 'collectType',
    label: '采集方式',
    componentProps: {
      allowClear: true,
      getPopupContainer,
      options: collectTypeOptions,
    },
  },
  {
    component: 'Select',
    fieldName: 'authenticationStatus',
    label: '认证状态',
    componentProps: {
      allowClear: true,
      getPopupContainer,
      options: chosenStatusOptions,
    },
  },
  {
    component: 'Select',
    fieldName: 'deductionStatus',
    label: '抵扣状态',
    componentProps: {
      allowClear: true,
      getPopupContainer,
      options: deductionStatusOptions,
    },
  },
];

export function buildQueryParams(formValues: Record<string, any>) {
  const params = { ...formValues } as Record<string, any>;

  if (Array.isArray(params.billDateRange) && params.billDateRange.length === 2) {
    params.billDateStart = params.billDateRange[0];
    params.billDateEnd = params.billDateRange[1];
  }
  delete params.billDateRange;

  return params;
}

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 56 },
  {
    field: 'billId',
    minWidth: 220,
    showOverflow: true,
    title: '票据ID',
  },
  {
    field: 'billCode',
    minWidth: 140,
    showOverflow: true,
    title: '发票代码',
  },
  {
    field: 'billNo',
    minWidth: 140,
    showOverflow: true,
    title: '发票号码',
  },
  {
    field: 'billDate',
    minWidth: 120,
    showOverflow: true,
    title: '开票日期',
  },
  {
    field: 'billType',
    minWidth: 120,
    showOverflow: true,
    title: '发票类型',
  },
  {
    field: 'billSatatus',
    minWidth: 120,
    title: '发票状态',
    slots: {
      default: ({ row }) => optionLabel(row.billSatatus, billStatusOptions),
    },
  },
  {
    field: 'checkStatus',
    minWidth: 120,
    title: '查验状态',
    slots: {
      default: ({ row }) => optionLabel(row.checkStatus, checkStatusOptions),
    },
  },
  {
    field: 'buyerName',
    minWidth: 180,
    showOverflow: true,
    title: '购方名称',
  },
  {
    field: 'buyerTaxno',
    minWidth: 180,
    showOverflow: true,
    title: '购方税号',
  },
  {
    field: 'sellerName',
    minWidth: 180,
    showOverflow: true,
    title: '销方名称',
  },
  {
    field: 'sellerTaxno',
    minWidth: 180,
    showOverflow: true,
    title: '销方税号',
  },
  {
    field: 'amountIncome',
    minWidth: 120,
    title: '收入金额',
  },
  {
    field: 'amountTax',
    minWidth: 120,
    title: '税额',
  },
  {
    field: 'amountTotal',
    minWidth: 120,
    title: '价税合计',
  },
  {
    field: 'collectType',
    minWidth: 140,
    title: '采集方式',
    slots: {
      default: ({ row }) => optionLabel(row.collectType, collectTypeOptions),
    },
  },
  {
    field: 'authenticationStatus',
    minWidth: 120,
    title: '认证状态',
    slots: {
      default: ({ row }) =>
        optionLabel(row.authenticationStatus, chosenStatusOptions),
    },
  },
  {
    field: 'deductionStatus',
    minWidth: 120,
    title: '抵扣状态',
    slots: {
      default: ({ row }) =>
        optionLabel(row.deductionStatus, deductionStatusOptions),
    },
  },
  {
    field: 'tenantId',
    minWidth: 120,
    showOverflow: true,
    title: '租户编号',
  },
  {
    field: 'createTime',
    minWidth: 170,
    title: '创建时间',
  },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    width: 180,
  },
];

export function drawerSchema(isUpdate = false) {
  return [
    ...buildGroup('基础信息', 'basic', [
      { ...basicFields[0], componentProps: { disabled: isUpdate } },
      ...basicFields.slice(1),
    ]),
    ...buildGroup('购方信息', 'buyer', buyerFields),
    ...buildGroup('销方信息', 'seller', sellerFields),
    ...buildGroup('金额信息', 'amount', amountFields),
    ...buildGroup('采集与认证', 'collectAuth', collectAuthFields),
    ...buildGroup('转出与抵扣', 'transferDeduction', transferDeductionFields),
    ...buildGroup('查验与比对', 'checkCompare', checkCompareFields),
    ...buildGroup('纸票与附件', 'attachment', attachmentFields),
    ...buildGroup('扩展信息', 'extra', extraFields),
  ];
}
