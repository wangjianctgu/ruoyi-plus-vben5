import type { VbenFormSchema } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { getDictOptions } from '#/utils/dict';
import { DictEnum } from '@vben/constants';
import { renderDict } from '#/utils/render';

/**
 * 查询表单配置
 */
export const querySchema = (): VbenFormSchema[] => [
  {
    component: 'Input',
    fieldName: 'billId',
    label: '票据编号',
  },
  {
    component: 'RangePicker',
    fieldName: 'applyDateRange',
    label: '申请日期',
  },
  {
    component: 'Input',
    fieldName: 'gmfmc',
    label: '购方名称',
  },
  {
    component: 'Input',
    fieldName: 'gmfnsrsbh',
    label: '购方税号',
  },
  {
    component: 'Input',
    fieldName: 'xsfmc',
    label: '销方名称',
  },
  {
    component: 'Input',
    fieldName: 'xsfnsrsbh',
    label: '销方税号',
  },
  {
    component: 'Select',
    fieldName: 'fpzl',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_DIGITAL_FAPIAO_TYPE),
    },
    label: '发票种类',
  },
  {
    component: 'Select',
    fieldName: 'issueType',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_ISSUE_TYPE),
    },
    label: '开具种类',
  },
  {
    component: 'Select',
    fieldName: 'dataSource',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_DATA_SOURCE),
    },
    label: '数据来源',
  },
  {
    component: 'Select',
    fieldName: 'verifyStatus',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_VERIFY_STATUS),
    },
    label: '校验状态',
  },
  {
    component: 'Select',
    fieldName: 'datastatus',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_DATASTATUS1),
    },
    label: '票据状态',
  },
];

/**
 * 表格列配置
 */
export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60, fixed: 'left' },
  {
    field: 'verifyStatus',
    title: '校验状态',
    slots: {
      default: ({ row }) => {
        return renderDict(row.verifyStatus, DictEnum.OUTPUT_VERIFY_STATUS);
      },
    },
    minWidth: 100,
  },
  {
    field: 'datastatus',
    title: '票据状态',
    slots: {
      default: ({ row }) => {
        return renderDict(row.datastatus, DictEnum.OUTPUT_DATASTATUS1);
      },
    },
    minWidth: 150,
  },
  {
    field: 'billId',
    title: '票据编号',
    fixed: 'left',
    minWidth: 150,
  },
  {
    field: 'applyDate',
    title: '申请日期',
    minWidth: 100,
  },
  {
    field: 'gmfmc',
    title: '购方名称',
    minWidth: 120,
  },
  {
    field: 'gmfnsrsbh',
    title: '购方税号',
    minWidth: 150,
  },
  {
    field: 'gmfdzdh',
    title: '购方地址电话',
    minWidth: 150,
  },
  {
    field: 'gmfkhh',
    title: '购方开户行',
    minWidth: 150,
  },
  {
    field: 'gmfyhzh',
    title: '购方银行账号',
    minWidth: 150,
  },
  {
    field: 'khlx',
    title: '购方客户类型',
    slots: {
      default: ({ row }) => {
        return renderDict(row.khlx, DictEnum.OUTPUT_KHLX);
      },
    },
    minWidth: 100,
  },
  {
    field: 'xsfmc',
    title: '销方名称',
    minWidth: 120,
  },
  {
    field: 'xsfnsrsbh',
    title: '销方税号',
    minWidth: 150,
  },
  {
    field: 'xsfdzdh',
    title: '销方地址电话',
    minWidth: 150,
  },
  {
    field: 'xsfyhzh',
    title: '销方银行账号',
    minWidth: 150,
  },
  {
    field: 'hjje',
    title: '合计金额',
    minWidth: 100,
  },
  {
    field: 'hjse',
    title: '合计税额',
    minWidth: 100,
  },
  {
    field: 'jshj',
    title: '价税合计',
    minWidth: 100,
  },
  {
    field: 'kpr',
    title: '开票人',
    minWidth: 70,
  },
  {
    field: 'fhr',
    title: '复核人',
    minWidth: 70,
  },
  {
    field: 'skr',
    title: '收款人',
    minWidth: 70,
  },
  {
    field: 'fpzl',
    title: '发票种类',
    slots: {
      default: ({ row }) => {
        return renderDict(row.fpzl, DictEnum.OUTPUT_DIGITAL_FAPIAO_TYPE);
      },
    },
    minWidth: 100,
  },
  {
    field: 'issueType',
    title: '开具种类',
    slots: {
      default: ({ row }) => {
        return renderDict(row.issueType, DictEnum.OUTPUT_ISSUE_TYPE);
      },
    },
    minWidth: 100,
  },
  {
    field: 'dataSource',
    title: '数据来源',
    slots: {
      default: ({ row }) => {
        return renderDict(row.dataSource, DictEnum.OUTPUT_DATA_SOURCE);
      },
    },
    minWidth: 100,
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
 * 查看详情表单配置
 */
export const viewSchema = (): VbenFormSchema[] => [
  {
    component: 'Divider',
    label: '发票信息',
    fieldName: 'divider1',
    formItemClass: 'col-span-2',
  },
  {
    component: 'Input',
    fieldName: 'billId',
    label: '票据编号',
  },
  {
    component: 'DatePicker',
    fieldName: 'applyDate',
    label: '申请日期',
  },
  {
    component: 'DatePicker',
    fieldName: 'billDate',
    label: '开票日期',
  },
  {
    component: 'Input',
    fieldName: 'billNo',
    label: '发票号码',
  },
  {
    component: 'Input',
    fieldName: 'gmfmc',
    label: '购方名称',
  },
  {
    component: 'Input',
    fieldName: 'gmfnsrsbh',
    label: '购方税号',
  },
  {
    component: 'Select',
    fieldName: 'khlx',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_KHLX),
    },
    label: '购方客户类型',
  },
  {
    component: 'Input',
    fieldName: 'gmfdzdh',
    label: '购方地址电话',
  },
  {
    component: 'Input',
    fieldName: 'gmfkhh',
    label: '购方开户行',
  },
  {
    component: 'Input',
    fieldName: 'gmfyhzh',
    label: '购方银行账号',
  },
  {
    component: 'Select',
    fieldName: 'gmfxz',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_GMFXZ),
    },
    label: '购方性质',
  },
  {
    component: 'Input',
    fieldName: 'gmfsj',
    label: '购方手机',
  },
  {
    component: 'Input',
    fieldName: 'gmfsfzhm',
    label: '购方身份证号码',
  },
  {
    component: 'Input',
    fieldName: 'gmfemail',
    label: '购方邮箱',
  },
  {
    component: 'Select',
    fieldName: 'collectionMethod',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_COLLECTION_METHOD),
    },
    label: '购方取票方式',
  },
  {
    component: 'Divider',
    label: '销方信息',
    fieldName: 'divider2',
    formItemClass: 'col-span-2',
  },
  {
    component: 'Input',
    fieldName: 'xsfmc',
    label: '销方名称',
  },
  {
    component: 'Input',
    fieldName: 'xsfnsrsbh',
    label: '销方税号',
  },
  {
    component: 'Input',
    fieldName: 'xsfdzdh',
    label: '销方地址电话',
  },
  {
    component: 'Input',
    fieldName: 'xsfyhzh',
    label: '销方银行账号',
  },
  {
    component: 'Divider',
    label: '金额信息',
    fieldName: 'divider3',
    formItemClass: 'col-span-2',
  },
  {
    component: 'Input',
    fieldName: 'hjje',
    label: '合计金额',
  },
  {
    component: 'Input',
    fieldName: 'hjse',
    label: '合计税额',
  },
  {
    component: 'Input',
    fieldName: 'jshj',
    label: '价税合计',
  },
  {
    component: 'Input',
    fieldName: 'kpr',
    label: '开票人',
  },
  {
    component: 'Input',
    fieldName: 'fhr',
    label: '复核人',
  },
  {
    component: 'Input',
    fieldName: 'skr',
    label: '收款人',
  },
  {
    component: 'Divider',
    label: '开票信息',
    fieldName: 'divider4',
    formItemClass: 'col-span-2',
  },
  {
    component: 'Select',
    fieldName: 'fpzl',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_DIGITAL_FAPIAO_TYPE),
    },
    label: '发票种类',
  },
  {
    component: 'Select',
    fieldName: 'issueType',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_ISSUE_TYPE),
    },
    label: '开具种类',
  },
  {
    component: 'Select',
    fieldName: 'isReverse',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_IS_REVERSE),
    },
    label: '红冲状态',
  },
  {
    component: 'Textarea',
    fieldName: 'bz',
    label: '备注',
  },
  {
    component: 'Divider',
    label: '数据状态信息',
    fieldName: 'divider5',
    formItemClass: 'col-span-2',
  },
  {
    component: 'Select',
    fieldName: 'dataSource',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_DATA_SOURCE),
    },
    label: '数据来源',
  },
  {
    component: 'Select',
    fieldName: 'verifyStatus',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_VERIFY_STATUS),
    },
    label: '校验状态',
  },
  {
    component: 'Input',
    fieldName: 'verifyMsg',
    label: '校验信息',
  },
  {
    component: 'Select',
    fieldName: 'datastatus',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_DATASTATUS1),
    },
    label: '票据状态',
  },
  {
    component: 'Input',
    fieldName: 'checkReason',
    label: '审核拒绝原因',
  },
];