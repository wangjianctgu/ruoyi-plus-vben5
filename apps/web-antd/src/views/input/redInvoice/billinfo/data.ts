import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';
import type { InputBillInfo } from '#/api/input/redInvoice/billinfo/model';

import { getPopupContainer } from '@vben/utils';

type OptionItem = {
  label: string;
  value: string;
};

type FieldMeta = {
  component?: 'Input' | 'InputNumber' | 'Select' | 'Textarea' | 'DatePicker';
  componentProps?: Record<string, any>;
  fieldName: keyof InputBillInfo | string;
  formItemClass?: string;
  label: string;
  options?: OptionItem[];
  placeholder?: string;
  required?: boolean;
};

const billSourceOptions: OptionItem[] = [
  { label: '归集', value: '0' },
  { label: '查验', value: '1' },
];

const billTypeOptions: OptionItem[] = [
  { label: '增值税专用发票', value: '01' },
  { label: '增值税普通发票', value: '02' },
  { label: '增值税电子普通发票', value: '03' },
  { label: '增值税电子专用发票', value: '04' },
  { label: '机动车销售统一发票', value: '10' },
  { label: '二手车销售统一发票', value: '11' },
];

const billStatusOptions: OptionItem[] = [
  { label: '正常', value: '0' },
  { label: '作废', value: '1' },
  { label: '红冲', value: '2' },
  { label: '异常', value: '3' },
];

const checkResultOptions: OptionItem[] = [
  { label: '查验成功', value: '1' },
  { label: '查验失败', value: '2' },
  { label: '未查验', value: '3' },
];

const chosenStatusOptions: OptionItem[] = [
  { label: '未勾选', value: '0' },
  { label: '已勾选', value: '1' },
  { label: '部分勾选', value: '2' },
];

const entryStatusOptions: OptionItem[] = [
  { label: '未入账', value: '0' },
  { label: '已入账', value: '1' },
  { label: '入账失败', value: '2' },
];

const lockStatusOptions: OptionItem[] = [
  { label: '未锁定', value: '0' },
  { label: '已锁定', value: '1' },
];

const yesNoOptions: OptionItem[] = [
  { label: '否', value: '0' },
  { label: '是', value: '1' },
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

  if (component === 'DatePicker') {
    schema.componentProps = {
      format: 'YYYYMMDD',
      placeholder: meta.placeholder ?? `请选择${meta.label}`,
      valueFormat: 'YYYYMMDD',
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
  { fieldName: 'id', label: 'ID', componentProps: { disabled: true } },
  {
    component: 'Select',
    fieldName: 'billsource',
    label: '来源',
    options: billSourceOptions,
  },
  { fieldName: 'fpdm', label: '发票代码' },
  { fieldName: 'fphm', label: '发票号码', required: true },
  {
    component: 'DatePicker',
    fieldName: 'kprq',
    label: '开票日期',
    required: true,
  },
  {
    component: 'Select',
    fieldName: 'fplx',
    label: '发票类型',
    options: billTypeOptions,
    required: true,
  },
  {
    component: 'Select',
    fieldName: 'fpzt',
    label: '发票状态',
    options: billStatusOptions,
  },
  { fieldName: 'fppzdm', label: '发票票种代码' },
  { fieldName: 'fpyt', label: '发票用途' },
  { fieldName: 'jym', label: '校验码' },
];

const sellerFields: FieldMeta[] = [
  { fieldName: 'xsfnsrsbh', label: '销售方纳税人识别号' },
  { fieldName: 'xsfmc', label: '销售方纳税人名称' },
  { fieldName: 'xsfdzdh', label: '销售方地址电话' },
  { fieldName: 'xsfyhzh', label: '销售方银行账号' },
];

const buyerFields: FieldMeta[] = [
  { fieldName: 'gmfnsrsbh', label: '购买方纳税人识别号' },
  { fieldName: 'gmfmc', label: '购买方纳税人名称' },
  { fieldName: 'gmfdzdh', label: '购买方地址电话' },
  { fieldName: 'gmfyhzh', label: '购买方银行账号' },
];

const amountFields: FieldMeta[] = [
  { component: 'InputNumber', componentProps: { precision: 2 }, fieldName: 'je', label: '金额' },
  { component: 'InputNumber', componentProps: { precision: 2 }, fieldName: 'se', label: '税额' },
  { component: 'InputNumber', componentProps: { precision: 2 }, fieldName: 'slv', label: '税率' },
  { component: 'InputNumber', componentProps: { precision: 2 }, fieldName: 'jshj', label: '价税合计' },
];

const statusFields: FieldMeta[] = [
  {
    component: 'Select',
    fieldName: 'gxzt',
    label: '勾选状态',
    options: chosenStatusOptions,
  },
  { fieldName: 'gxsj', label: '勾选时间', placeholder: 'YYYYMMDD' },
  {
    component: 'Select',
    fieldName: 'gxjg',
    label: '勾选结果',
    options: chosenStatusOptions,
  },
  {
    component: 'Textarea',
    fieldName: 'gxfailuremsg',
    label: '勾选失败原因',
  },
  {
    component: 'Select',
    fieldName: 'rzzt',
    label: '入账状态',
    options: entryStatusOptions,
  },
  { fieldName: 'rzsj', label: '入账时间', placeholder: 'YYYYMMDD' },
  {
    component: 'Select',
    fieldName: 'rzjg',
    label: '入账结果',
    options: yesNoOptions,
  },
  {
    component: 'Textarea',
    fieldName: 'rzfailuremsg',
    label: '入账失败原因',
  },
  {
    component: 'Select',
    fieldName: 'cyjg',
    label: '查验结果',
    options: checkResultOptions,
  },
  {
    component: 'Select',
    fieldName: 'sdzt',
    label: '锁定状态',
    options: lockStatusOptions,
  },
  {
    component: 'Select',
    fieldName: 'ycpzzt',
    label: '异常凭证状态',
    options: yesNoOptions,
  },
];

const personFields: FieldMeta[] = [
  { fieldName: 'kpr', label: '开票人' },
  { fieldName: 'fhrxm', label: '复核人姓名' },
  { fieldName: 'skrxm', label: '收款人姓名' },
];

const otherFields: FieldMeta[] = [
  { fieldName: 'skssq', label: '税款所属期' },
  { fieldName: 'yrzskssq', label: '已入账税款所属期' },
  { fieldName: 'zzfphm', label: '纸质发票号码' },
  { fieldName: 'batchId', label: '批次号' },
  { fieldName: 'yxpath', label: '影像文件地址' },
  { fieldName: 'yxuploaduser', label: '影像文件上传人' },
  { fieldName: 'yxuploadtime', label: '影像文件上传时间' },
  { fieldName: 'ncpcljg', label: '农产品处理结果' },
  { fieldName: 'ncplx', label: '农产品类型' },
  { fieldName: 'ncpgxlx', label: '农产品勾选类型' },
  { fieldName: 'ncpqrzt', label: '农产品确认状态' },
  { fieldName: 'ncpqrsj', label: '农产品确认时间' },
  {
    component: 'Textarea',
    fieldName: 'remark',
    label: '备注',
  },
];

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'id',
    label: 'ID',
  },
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
    component: 'RangePicker',
    fieldName: 'kprqRange',
    label: '开票日期',
    componentProps: {
      valueFormat: 'YYYYMMDD',
    },
  },
  {
    component: 'Select',
    fieldName: 'billsource',
    label: '来源',
    componentProps: {
      allowClear: true,
      getPopupContainer,
      options: billSourceOptions,
    },
  },
  {
    component: 'Select',
    fieldName: 'fplx',
    label: '发票类型',
    componentProps: {
      allowClear: true,
      getPopupContainer,
      options: billTypeOptions,
    },
  },
  {
    component: 'Select',
    fieldName: 'fpzt',
    label: '发票状态',
    componentProps: {
      allowClear: true,
      getPopupContainer,
      options: billStatusOptions,
    },
  },
  {
    component: 'Input',
    fieldName: 'xsfnsrsbh',
    label: '销售方纳税人识别号',
  },
  {
    component: 'Input',
    fieldName: 'xsfmc',
    label: '销售方纳税人名称',
  },
  {
    component: 'Input',
    fieldName: 'gmfnsrsbh',
    label: '购买方纳税人识别号',
  },
  {
    component: 'Input',
    fieldName: 'gmfmc',
    label: '购买方纳税人名称',
  },
  {
    component: 'Select',
    fieldName: 'gxzt',
    label: '勾选状态',
    componentProps: {
      allowClear: true,
      getPopupContainer,
      options: chosenStatusOptions,
    },
  },
  {
    component: 'Select',
    fieldName: 'rzzt',
    label: '入账状态',
    componentProps: {
      allowClear: true,
      getPopupContainer,
      options: entryStatusOptions,
    },
  },
  {
    component: 'Select',
    fieldName: 'cyjg',
    label: '查验结果',
    componentProps: {
      allowClear: true,
      getPopupContainer,
      options: checkResultOptions,
    },
  },
  {
    component: 'Input',
    fieldName: 'batchId',
    label: '批次号',
  },
];

export function buildQueryParams(formValues: Record<string, any>) {
  const params = { ...formValues } as Record<string, any>;

  if (Array.isArray(params.kprqRange) && params.kprqRange.length === 2) {
    params.kprqStart = params.kprqRange[0];
    params.kprqEnd = params.kprqRange[1];
  }
  delete params.kprqRange;

  return params;
}

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 56 },
  {
    field: 'id',
    minWidth: 220,
    showOverflow: true,
    title: 'ID',
  },
  {
    field: 'billsource',
    minWidth: 100,
    title: '来源',
    slots: {
      default: ({ row }) => optionLabel(row.billsource, billSourceOptions),
    },
  },
  {
    field: 'fpdm',
    minWidth: 140,
    showOverflow: true,
    title: '发票代码',
  },
  {
    field: 'fphm',
    minWidth: 140,
    showOverflow: true,
    title: '发票号码',
  },
  {
    field: 'zzfphm',
    minWidth: 140,
    showOverflow: true,
    title: '纸质发票号码',
  },
  {
    field: 'kprq',
    minWidth: 120,
    showOverflow: true,
    title: '开票日期',
  },
  {
    field: 'fplx',
    minWidth: 140,
    title: '发票类型',
    slots: {
      default: ({ row }) => optionLabel(row.fplx, billTypeOptions),
    },
  },
  {
    field: 'fpzt',
    minWidth: 100,
    title: '发票状态',
    slots: {
      default: ({ row }) => optionLabel(row.fpzt, billStatusOptions),
    },
  },
  {
    field: 'xsfnsrsbh',
    minWidth: 180,
    showOverflow: true,
    title: '销售方纳税人识别号',
  },
  {
    field: 'xsfmc',
    minWidth: 180,
    showOverflow: true,
    title: '销售方纳税人名称',
  },
  {
    field: 'gmfnsrsbh',
    minWidth: 180,
    showOverflow: true,
    title: '购买方纳税人识别号',
  },
  {
    field: 'gmfmc',
    minWidth: 180,
    showOverflow: true,
    title: '购买方纳税人名称',
  },
  {
    field: 'je',
    minWidth: 120,
    title: '金额',
  },
  {
    field: 'se',
    minWidth: 120,
    title: '税额',
  },
  {
    field: 'slv',
    minWidth: 100,
    title: '税率',
  },
  {
    field: 'jshj',
    minWidth: 120,
    title: '价税合计',
  },
  {
    field: 'gxzt',
    minWidth: 100,
    title: '勾选状态',
    slots: {
      default: ({ row }) => optionLabel(row.gxzt, chosenStatusOptions),
    },
  },
  {
    field: 'gxsj',
    minWidth: 120,
    showOverflow: true,
    title: '勾选时间',
  },
  {
    field: 'rzzt',
    minWidth: 100,
    title: '入账状态',
    slots: {
      default: ({ row }) => optionLabel(row.rzzt, entryStatusOptions),
    },
  },
  {
    field: 'rzsj',
    minWidth: 120,
    showOverflow: true,
    title: '入账时间',
  },
  {
    field: 'cyjg',
    minWidth: 100,
    title: '查验结果',
    slots: {
      default: ({ row }) => optionLabel(row.cyjg, checkResultOptions),
    },
  },
  {
    field: 'sdzt',
    minWidth: 100,
    title: '锁定状态',
    slots: {
      default: ({ row }) => optionLabel(row.sdzt, lockStatusOptions),
    },
  },
  {
    field: 'kpr',
    minWidth: 100,
    showOverflow: true,
    title: '开票人',
  },
  {
    field: 'batchId',
    minWidth: 140,
    showOverflow: true,
    title: '批次号',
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
    ...buildGroup('销售方信息', 'seller', sellerFields),
    ...buildGroup('购买方信息', 'buyer', buyerFields),
    ...buildGroup('金额信息', 'amount', amountFields),
    ...buildGroup('状态信息', 'status', statusFields),
    ...buildGroup('人员信息', 'person', personFields),
    ...buildGroup('其他信息', 'other', otherFields),
  ];
}