import type { VbenFormSchema } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { DictEnum } from '@vben/constants';
import { h } from 'vue';

import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';

const checkReasonStatuses = new Set(['03', '06', '12', '19']);

function buildRangeField(fieldName: string, label: string): VbenFormSchema {
  return {
    component: 'RangePicker',
    fieldName,
    label,
    componentProps: {
      showTime: true,
      valueFormat: 'YYYY-MM-DD HH:mm:ss',
    },
  };
}

function renderWithMessage(
  value: string | undefined,
  dict: string,
  message?: string,
) {
  const nodes: any[] = [h('div', renderDict(value ?? '', dict))];

  if (message) {
    nodes.push(
      h(
        'div',
        {
          class:
            'mt-1 max-w-[260px] whitespace-normal break-all text-[12px] leading-5 text-red-500',
        },
        message,
      ),
    );
  }

  return h('div', { class: 'leading-5' }, nodes);
}

/**
 * 构建红票查询表单 Schema
 */
export function buildRedBillQuerySchema(options?: {
  includeBillDate?: boolean;
  includeBillNo?: boolean;
  includePdfStatus?: boolean;
}): VbenFormSchema[] {
  const {
    includeBillDate = false,
    includeBillNo = false,
    includePdfStatus = false,
  } = options ?? {};

  const schema: VbenFormSchema[] = [
    { component: 'Input', fieldName: 'billId', label: '票据编号' },
    buildRangeField('applyDateRange', '申请日期'),
  ];

  if (includeBillDate) {
    schema.push(buildRangeField('billDateRange', '开票日期'));
  }

  if (includeBillNo) {
    schema.push({ component: 'Input', fieldName: 'billNo', label: '发票号码' });
  }

  schema.push(
    { component: 'Input', fieldName: 'gmfmc', label: '购方名称' },
    { component: 'Input', fieldName: 'gmfnsrsbh', label: '购方税号' },
    { component: 'Input', fieldName: 'xsfmc', label: '销方名称' },
    { component: 'Input', fieldName: 'xsfnsrsbh', label: '销方税号' },
  );

  if (includePdfStatus) {
    schema.push({
      component: 'Select',
      fieldName: 'pdfstatus',
      label: 'PDF状态',
      componentProps: { options: getDictOptions(DictEnum.OUTPUT_PDFSTATUS) },
    });
  }

  schema.push(
    {
      component: 'Select',
      fieldName: 'fpzl',
      label: '发票种类',
      componentProps: {
        options: getDictOptions(DictEnum.OUTPUT_DIGITAL_FAPIAO_TYPE),
      },
    },
    {
      component: 'Select',
      fieldName: 'issueType',
      label: '开具种类',
      componentProps: { options: getDictOptions(DictEnum.OUTPUT_ISSUE_TYPE) },
    },
    {
      component: 'Select',
      fieldName: 'dataSource',
      label: '数据来源',
      componentProps: { options: getDictOptions(DictEnum.OUTPUT_DATA_SOURCE) },
    },
    {
      component: 'Select',
      fieldName: 'verifyStatus',
      label: '校验状态',
      componentProps: { options: getDictOptions(DictEnum.OUTPUT_VERIFY_STATUS) },
    },
    {
      component: 'Select',
      fieldName: 'datastatus',
      label: '票据状态',
      componentProps: { options: getDictOptions(DictEnum.OUTPUT_DATASTATUS) },
    },
  );

  return schema;
}

/**
 * 构建查询参数
 */
export function buildRedBillQueryParams(formValues: Record<string, any>) {
  const params = { ...formValues } as Record<string, any>;

  if (
    Array.isArray(params.applyDateRange) &&
    params.applyDateRange.length === 2
  ) {
    params.params = {
      ...params.params,
      beginApplyDate: params.applyDateRange[0],
      endApplyDate: params.applyDateRange[1],
    };
  }
  delete params.applyDateRange;

  if (
    Array.isArray(params.billDateRange) &&
    params.billDateRange.length === 2
  ) {
    params.params = {
      ...params.params,
      beginBillDate: params.billDateRange[0],
      endBillDate: params.billDateRange[1],
    };
  }
  delete params.billDateRange;

  return params;
}

/**
 * 构建红票表格列
 */
export function buildRedBillColumns(options?: {
  actionWidth?: number;
  includeBillDate?: boolean;
  includeBillNo?: boolean;
  includePdfStatus?: boolean;
  includeOriBillInfo?: boolean;
}): VxeGridProps['columns'] {
  const {
    actionWidth = 220,
    includeBillDate = false,
    includeBillNo = false,
    includePdfStatus = false,
    includeOriBillInfo = true,
  } = options ?? {};

  const columns: VxeGridProps['columns'] = [
    { type: 'checkbox', width: 56, fixed: 'left' },
    {
      field: 'verifyStatus',
      title: '校验状态',
      minWidth: 120,
      slots: {
        default: ({ row }) =>
          renderWithMessage(
            row.verifyStatus,
            DictEnum.OUTPUT_VERIFY_STATUS,
            row.verifyStatus === '02' ? row.verifyMsg : '',
          ),
      },
    },
    {
      field: 'datastatus',
      title: '票据状态',
      minWidth: 150,
      slots: {
        default: ({ row }) =>
          renderWithMessage(
            row.datastatus,
            DictEnum.OUTPUT_DATASTATUS,
            checkReasonStatuses.has(row.datastatus) ? row.checkReason : '',
          ),
      },
    },
    { field: 'billId', title: '红冲票据编号', fixed: 'left', minWidth: 160 },
    { field: 'applyDate', title: '红冲申请日期', minWidth: 160 },
  ];

  if (includeBillDate) {
    columns.push({ field: 'billDate', title: '开票日期', minWidth: 160 });
  }

  if (includeBillNo) {
    columns.push({ field: 'billNo', title: '发票号码', minWidth: 140 });
  }

  columns.push(
    { field: 'gmfmc', title: '购方名称', minWidth: 160 },
    { field: 'gmfnsrsbh', title: '购方税号', minWidth: 180 },
    { field: 'gmfdzdh', title: '购方地址电话', minWidth: 180 },
    { field: 'gmfkhh', title: '购方开户行', minWidth: 160 },
    { field: 'gmfyhzh', title: '购方银行账号', minWidth: 180 },
    {
      field: 'khlx',
      title: '购方客户类型',
      minWidth: 120,
      slots: {
        default: ({ row }) => renderDict(row.khlx, DictEnum.OUTPUT_KHLX),
      },
    },
    { field: 'xsfmc', title: '销方名称', minWidth: 160 },
    { field: 'xsfnsrsbh', title: '销方税号', minWidth: 180 },
    { field: 'xsfdzdh', title: '销方地址电话', minWidth: 180 },
    { field: 'xsfyhzh', title: '销方银行账号', minWidth: 180 },
    { field: 'hjje', title: '合计金额', minWidth: 120 },
    { field: 'hjse', title: '合计税额', minWidth: 120 },
    { field: 'jshj', title: '价税合计', minWidth: 120 },
    { field: 'kpr', title: '开票人', minWidth: 100 },
    { field: 'fhr', title: '复核人', minWidth: 100 },
    { field: 'skr', title: '收款人', minWidth: 100 },
    {
      field: 'fpzl',
      title: '发票种类',
      minWidth: 120,
      slots: {
        default: ({ row }) =>
          renderDict(row.fpzl, DictEnum.OUTPUT_DIGITAL_FAPIAO_TYPE),
      },
    },
    {
      field: 'issueType',
      title: '开具种类',
      minWidth: 120,
      slots: {
        default: ({ row }) =>
          renderDict(row.issueType, DictEnum.OUTPUT_ISSUE_TYPE),
      },
    },
    {
      field: 'dataSource',
      title: '数据来源',
      minWidth: 120,
      slots: {
        default: ({ row }) =>
          renderDict(row.dataSource, DictEnum.OUTPUT_DATA_SOURCE),
      },
    },
  );

  if (includePdfStatus) {
    columns.push({
      field: 'pdfstatus',
      title: 'PDF状态',
      minWidth: 120,
      slots: {
        default: ({ row }) =>
          renderDict(row.pdfstatus, DictEnum.OUTPUT_PDFSTATUS),
      },
    });
  }

  if (includeOriBillInfo) {
    columns.push(
      { field: 'oriBillId', title: '原蓝票票据编号', minWidth: 160 },
      { field: 'oriBillNo', title: '原蓝票发票号码', minWidth: 140 },
      {
        field: 'operatestatus',
        title: '原蓝票票据状态',
        minWidth: 120,
        slots: {
          default: ({ row }) =>
            renderDict(row.operatestatus, DictEnum.OUTPUT_DATASTATUS),
        },
      },
    );
  }

  columns.push({
    field: 'action',
    title: '操作',
    fixed: 'right',
    width: 'auto',
    slots: { default: 'action' },
  });

  return columns;
}

/**
 * 构建红票详情表单 Schema
 */
export function buildRedBillDetailSchema(options?: {
  includePdfFields?: boolean;
  includeCheckReason?: boolean;
}): VbenFormSchema[] {
  const { includePdfFields = false, includeCheckReason = true } = options ?? {};

  const schema: VbenFormSchema[] = [
    {
      component: 'Divider',
      fieldName: 'baseDivider',
      label: '发票信息',
      formItemClass: 'col-span-2',
    },
    { component: 'Input', fieldName: 'billId', label: '票据编号' },
    { component: 'Input', fieldName: 'billNo', label: '发票号码' },
    {
      component: 'DatePicker',
      fieldName: 'applyDate',
      label: '申请日期',
      componentProps: {
        valueFormat: 'YYYY-MM-DD',
      },
    },
    {
      component: 'DatePicker',
      fieldName: 'billDate',
      label: '开票日期',
      componentProps: {
        valueFormat: 'YYYY-MM-DD',
      },
    },
    {
      component: 'Divider',
      fieldName: 'buyerDivider',
      label: '购方信息',
      formItemClass: 'col-span-2',
    },
    { component: 'Input', fieldName: 'gmfmc', label: '购方名称' },
    { component: 'Input', fieldName: 'gmfnsrsbh', label: '购方税号' },
    {
      component: 'Select',
      fieldName: 'khlx',
      label: '购方客户类型',
      componentProps: { options: getDictOptions(DictEnum.OUTPUT_KHLX) },
    },
    {
      component: 'Select',
      fieldName: 'gmfxz',
      label: '购方性质',
      componentProps: { options: getDictOptions(DictEnum.OUTPUT_GMFXZ) },
    },
    { component: 'Input', fieldName: 'gmfdzdh', label: '购方地址电话' },
    { component: 'Input', fieldName: 'gmfkhh', label: '购方开户行' },
    { component: 'Input', fieldName: 'gmfyhzh', label: '购方银行账号' },
    { component: 'Input', fieldName: 'gmfsj', label: '购方手机' },
    { component: 'Input', fieldName: 'gmfemail', label: '购方邮箱' },
    {
      component: 'Select',
      fieldName: 'collectionMethod',
      label: '取票方式',
      componentProps: {
        options: getDictOptions(DictEnum.OUTPUT_COLLECTION_METHOD),
      },
    },
    {
      component: 'Divider',
      fieldName: 'sellerDivider',
      label: '销方信息',
      formItemClass: 'col-span-2',
    },
    { component: 'Input', fieldName: 'xsfmc', label: '销方名称' },
    { component: 'Input', fieldName: 'xsfnsrsbh', label: '销方税号' },
    { component: 'Input', fieldName: 'xsfdzdh', label: '销方地址电话' },
    { component: 'Input', fieldName: 'xsfyhzh', label: '销方银行账号' },
    {
      component: 'Divider',
      fieldName: 'amountDivider',
      label: '金额信息',
      formItemClass: 'col-span-2',
    },
    { component: 'Input', fieldName: 'hjje', label: '合计金额' },
    { component: 'Input', fieldName: 'hjse', label: '合计税额' },
    { component: 'Input', fieldName: 'jshj', label: '价税合计' },
    { component: 'Input', fieldName: 'kpr', label: '开票人' },
    { component: 'Input', fieldName: 'fhr', label: '复核人' },
    { component: 'Input', fieldName: 'skr', label: '收款人' },
    {
      component: 'Divider',
      fieldName: 'issueDivider',
      label: '开票属性',
      formItemClass: 'col-span-2',
    },
    {
      component: 'Select',
      fieldName: 'fpzl',
      label: '发票种类',
      componentProps: {
        options: getDictOptions(DictEnum.OUTPUT_DIGITAL_FAPIAO_TYPE),
      },
    },
    {
      component: 'Select',
      fieldName: 'issueType',
      label: '开具种类',
      componentProps: { options: getDictOptions(DictEnum.OUTPUT_ISSUE_TYPE) },
    },
    {
      component: 'Select',
      fieldName: 'dataSource',
      label: '数据来源',
      componentProps: { options: getDictOptions(DictEnum.OUTPUT_DATA_SOURCE) },
    },
    { component: 'Textarea', fieldName: 'bz', label: '备注', formItemClass: 'col-span-2' },
    {
      component: 'Divider',
      fieldName: 'statusDivider',
      label: '状态信息',
      formItemClass: 'col-span-2',
    },
    {
      component: 'Select',
      fieldName: 'verifyStatus',
      label: '校验状态',
      componentProps: { options: getDictOptions(DictEnum.OUTPUT_VERIFY_STATUS) },
    },
    { component: 'Input', fieldName: 'verifyMsg', label: '校验信息' },
    {
      component: 'Select',
      fieldName: 'datastatus',
      label: '票据状态',
      componentProps: { options: getDictOptions(DictEnum.OUTPUT_DATASTATUS) },
    },
  ];

  if (includeCheckReason) {
    schema.push({ component: 'Input', fieldName: 'checkReason', label: '审核原因' });
  }

  if (includePdfFields) {
    schema.push(
      {
        component: 'Select',
        fieldName: 'pdfstatus',
        label: 'PDF状态',
        componentProps: { options: getDictOptions(DictEnum.OUTPUT_PDFSTATUS) },
      },
      { component: 'Input', fieldName: 'pdfmessg', label: 'PDF消息' },
      {
        component: 'Input',
        fieldName: 'pdfUrl',
        label: 'PDF地址',
        formItemClass: 'col-span-2',
      },
    );
  }

  // 原蓝票信息
  schema.push(
    {
      component: 'Divider',
      fieldName: 'oriBillDivider',
      label: '原蓝票信息',
      formItemClass: 'col-span-2',
    },
    { component: 'Input', fieldName: 'oriBillId', label: '原蓝票票据编号' },
    { component: 'Input', fieldName: 'oriBillNo', label: '原蓝票发票号码' },
    {
      component: 'Select',
      fieldName: 'operatestatus',
      label: '原蓝票票据状态',
      componentProps: { options: getDictOptions(DictEnum.OUTPUT_DATASTATUS) },
    },
  );

  return schema;
}

/**
 * 红票明细表格列
 */
export const redBillItemColumns = [
  { title: '明细编号', dataIndex: 'billItemId', key: 'billItemId', width: 140 },
  { title: '编码', dataIndex: 'spbm', key: 'spbm', width: 140 },
  { title: '项目名称', dataIndex: 'xmmc', key: 'xmmc', width: 180 },
  { title: '规格型号', dataIndex: 'ggxh', key: 'ggxh', width: 140 },
  { title: '单位', dataIndex: 'dw', key: 'dw', width: 90 },
  { title: '数量', dataIndex: 'xmsl', key: 'xmsl', width: 100 },
  { title: '单价', dataIndex: 'xmdj', key: 'xmdj', width: 100 },
  { title: '金额', dataIndex: 'xmje', key: 'xmje', width: 120 },
  { title: '税率', dataIndex: 'sl', key: 'sl', width: 100 },
  { title: '税额', dataIndex: 'se', key: 'se', width: 120 },
  { title: '含税标志', dataIndex: 'hsbz', key: 'hsbz', width: 100 },
  { title: '发票行性质', dataIndex: 'fphxz', key: 'fphxz', width: 120 },
  { title: '商品服务简称', dataIndex: 'spfwjc', key: 'spfwjc', width: 180 },
  { title: '备注', dataIndex: 'bz', key: 'bz', width: 180 },
];
