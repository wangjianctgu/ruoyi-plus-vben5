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
    fieldName: 'jylsh',
    label: '交易流水号',
  },
  {
    component: 'RangePicker',
    fieldName: 'qqrqRange',
    label: '请求日期',
    componentProps: {
      format: 'YYYYMMDD',
      valueFormat: 'YYYYMMDD',
    },
  },
  {
    component: 'RangePicker',
    fieldName: 'jyrqRange',
    label: '交易日期',
    componentProps: {
      format: 'YYYYMMDD',
      valueFormat: 'YYYYMMDD',
    },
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
    fieldName: 'fkzh',
    label: '购方付款账号',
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
    component: 'Select',
    fieldName: 'khlx',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_KHLX),
    },
    label: '购方客户类型',
  },
  {
    component: 'Input',
    fieldName: 'spbm',
    label: '商品编码',
  },
  {
    component: 'Input',
    fieldName: 'xmmc',
    label: '项目名称',
  },
  {
    component: 'Select',
    fieldName: 'hsbz',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_HSBZ),
    },
    label: '含税标志',
  },
  {
    component: 'Select',
    fieldName: 'kplx',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_KPLX),
    },
    label: '开票类型',
  },
  {
    component: 'Select',
    fieldName: 'fpzl',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_FPZL),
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
      options: getDictOptions(DictEnum.OUTPUT_TRANS_DATASTATUS),
    },
    label: '数据状态',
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
    component: 'Input',
    fieldName: 'billId',
    label: '票据编号',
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
    minWidth: 105,
  },
  {
    field: 'datastatus',
    title: '数据状态',
    slots: {
      default: ({ row }) => {
        return renderDict(row.datastatus, DictEnum.OUTPUT_TRANS_DATASTATUS);
      },
    },
    minWidth: 100,
  },
  {
    field: 'jylsh',
    title: '交易流水号',
    fixed: 'left',
    minWidth: 145,
  },
  {
    field: 'qqrq',
    title: '请求日期',
    minWidth: 98,
  },
  {
    field: 'jyrq',
    title: '交易日期',
    minWidth: 98,
  },
  {
    field: 'jylx',
    title: '交易类型',
    minWidth: 60,
  },
  {
    field: 'xsfmc',
    title: '销方名称',
    minWidth: 120,
  },
  {
    field: 'xsfnsrsbh',
    title: '销方识别号',
    minWidth: 100,
  },
  {
    field: 'gmfmc',
    title: '购方名称',
    minWidth: 120,
  },
  {
    field: 'gmfnsrsbh',
    title: '购方识别号',
    minWidth: 80,
  },
  {
    field: 'khlx',
    title: '购方客户类型',
    slots: {
      default: ({ row }) => {
        return renderDict(row.khlx, DictEnum.OUTPUT_KHLX);
      },
    },
    minWidth: 60,
  },
  {
    field: 'spbm',
    title: '商品编码',
    minWidth: 100,
  },
  {
    field: 'xmmc',
    title: '项目名称',
    minWidth: 100,
  },
  {
    field: 'hsbz',
    title: '含税标志',
    slots: {
      default: ({ row }) => {
        return renderDict(row.hsbz, DictEnum.OUTPUT_HSBZ);
      },
    },
    minWidth: 55,
  },
  {
    field: 'sl',
    title: '税率',
    minWidth: 75,
  },
  {
    field: 'jshj',
    title: '价税合计金额',
    minWidth: 100,
  },
  {
    field: 'hjje',
    title: '合计不含税金额',
    minWidth: 100,
  },
  {
    field: 'hjse',
    title: '合计税额',
    minWidth: 100,
  },
  {
    field: 'invoiceAmt',
    title: '已开票金额',
    minWidth: 100,
  },
  {
    field: 'balanceAmt',
    title: '未开票金额',
    minWidth: 100,
  },
  {
    field: 'kplx',
    title: '开票类型',
    slots: {
      default: ({ row }) => {
        return renderDict(row.kplx, DictEnum.OUTPUT_KPLX);
      },
    },
    minWidth: 80,
  },
  {
    field: 'fpzl',
    title: '发票种类',
    slots: {
      default: ({ row }) => {
        return renderDict(row.fpzl, DictEnum.OUTPUT_FPZL);
      },
    },
    minWidth: 80,
  },
  {
    field: 'issueType',
    title: '开具种类',
    slots: {
      default: ({ row }) => {
        return renderDict(row.issueType, DictEnum.OUTPUT_ISSUE_TYPE);
      },
    },
    minWidth: 80,
  },
  {
    field: 'isReverse',
    title: '红冲状态',
    slots: {
      default: ({ row }) => {
        return renderDict(row.isReverse, DictEnum.OUTPUT_IS_REVERSE);
      },
    },
    minWidth: 80,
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
    field: 'billId',
    title: '票据编号',
    minWidth: 120,
  },
  {
    title: '操作',
    width: 'auto',
    fixed: 'right',
    slots: {
      default: 'action',
    },
  },
];

/**
 * 弹窗表单配置
 */
export const modalSchema = (): VbenFormSchema[] => [
  {
    component: 'Input',
    dependencies: {
      show: () => false,
      triggerFields: [''],
    },
    fieldName: 'jylsh',
  },
  {
    component: 'Divider',
    label: '交易信息',
    fieldName: 'divider1',
    formItemClass: 'col-span-2',
  },
  {
    fieldName: 'xtly',
    label: '系统来源ID',
    component: 'Input',
  componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'ddh',
    label: '单据请求流水号',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'jylsh',
    label: '交易流水号',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'jyrq',
    label: '交易日期',
    component: 'DatePicker',
    componentProps: {
      format: 'YYYYMMDD',
      valueFormat: 'YYYYMMDD',
      style: { width: '100%' },
    },
  },
  {
    fieldName: 'jylx',
    label: '交易类型',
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
    fieldName: 'xsfnsrsbh',
    label: '销方识别号',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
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
    fieldName: 'fkzh',
    label: '购方付款账号',
    component: 'Input',
    // slot: 'fkzh',
  },
  {
    fieldName: 'fkmc',
    label: '购方付款名称',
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
    fieldName: 'gmfmc',
    label: '购方名称',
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
    fieldName: 'gmfkhh',
    label: '购方开户行',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'gmfxz',
    label: '购方性质',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_GMFXZ),
      style: { width: '100%' },
    },
  },
  {
    fieldName: 'gmfsj',
    label: '购方手机',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'khlx',
    label: '购方客户类型',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_KHLX),
      style: { width: '100%' },
    },
  },
  {
    fieldName: 'gmfsfzhm',
    label: '购方身份证号码',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'gmfemail',
    label: '购方邮箱',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'collectionMethod',
    label: '购方取票方式',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_COLLECTION_METHOD),
      style: { width: '100%' },
    },
  },
  {
    component: 'Divider',
    label: '交易明细信息',
    fieldName: 'divider4',
    formItemClass: 'col-span-2',
  },
  {
    fieldName: 'xzbz',
    label: '现转标志',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_XZBZ),
      style: { width: '100%' },
    },
  },
  {
    fieldName: 'kpr',
    label: '开票人',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'skr',
    label: '收款人',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'fhr',
    label: '复核人',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'qqrq',
    label: '请求日期',
    component: 'DatePicker',
    componentProps: {
      format: 'YYYYMMDD',
      valueFormat: 'YYYYMMDD',
      style: { width: '100%' },
    },
  },
  {
    fieldName: 'kplx',
    label: '开票类型',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_KPLX),
      style: { width: '100%' },
    },
  },
  {
    fieldName: 'fpzl',
    label: '发票种类',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_FPZL),
      style: { width: '100%' },
    },
  },
  {
    fieldName: 'qdbz',
    label: '清单标志',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_QDBZ),
      style: { width: '100%' },
    },
  },
  {
    fieldName: 'jshj',
    label: '价税合计金额',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'hjje',
    label: '合计不含税金额',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'hjse',
    label: '合计税额',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'hsbz',
    label: '含税标志',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_HSBZ),
      style: { width: '100%' },
    },
  },
  {
    fieldName: 'invoiceAmt',
    label: '已开票金额',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'balanceAmt',
    label: '未开票金额',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'bz',
    label: '备注',
    component: 'Textarea',
  },
  {
    component: 'Divider',
    label: '商品项目信息',
    fieldName: 'divider5',
    formItemClass: 'col-span-2',
  },
  {
    fieldName: 'spbm',
    label: '商品编码',
    component: 'Input',
    // slot: 'spbm',
  },
  {
    fieldName: 'xmmxxh',
    label: '项目明细序号',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'zxbm',
    label: '自行编码',
    component: 'Input',
  },
  {
    fieldName: 'xmmc',
    label: '项目名称',
    component: 'Input',
  },
  {
    fieldName: 'dw',
    label: '计量单位',
    component: 'Input',
  },
  {
    fieldName: 'ggxh',
    label: '规格型号',
    component: 'Input',
  },
  {
    fieldName: 'xmsl',
    label: '项目数量',
    component: 'InputNumber',
    componentProps: {
      style: { width: '100%' },
    },
  },
  {
    fieldName: 'xmdj',
    label: '项目单价',
    component: 'InputNumber',
    componentProps: {
      style: { width: '100%' },
    },
  },
  {
    fieldName: 'xmje',
    label: '项目金额',
    component: 'Input',
  },
  {
    fieldName: 'sl',
    label: '税率',
    component: 'Input',
  },
  {
    fieldName: 'se',
    label: '税额',
    component: 'Input',
  },
  {
    fieldName: 'fphxz',
    label: '发票行性质',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_FPHXZ),
      style: { width: '100%' },
    },
  },
  {
    fieldName: 'yhzcbs',
    label: '优惠政策标识',
    component: 'Input',
  },
  {
    fieldName: 'lslbs',
    label: '零税率标识',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_ZERO_TAXRATE),
      style: { width: '100%' },
    },
  },
  {
    fieldName: 'zzstsgl',
    label: '增值税特殊管理',
    component: 'Input',
  },
  {
    fieldName: 'kce',
    label: '扣除额',
    component: 'Input',
  },
];

/**
 * 选择客户弹窗查询表单配置
 */
export const custInfoQuerySchema = (): VbenFormSchema[] => [
  {
    component: 'Input',
    fieldName: 'gmfmc',
    label: '购方名称',
  },
];

/**
 * 选择客户弹窗表格列配置
 */
export const custInfoColumns: VxeGridProps['columns'] = [
  { type: 'radio', width: 60, fixed: 'left' },
  {
    field: 'fkzh',
    title: '购方付款账号',
    minWidth: 120,
  },
  {
    field: 'fkmc',
    title: '购方付款名称',
    minWidth: 130,
  },
  {
    field: 'gmfmc',
    title: '购方名称',
    minWidth: 130,
  },
  {
    field: 'gmfnsrsbh',
    title: '购方识别号',
    minWidth: 120,
  },
  {
    field: 'khlx',
    title: '购方客户类型',
    minWidth: 100,
    slots: {
      default: ({ row }) => {
        return renderDict(row.khlx, DictEnum.OUTPUT_KHLX);
      },
    },
  },
  {
    field: 'gmfdzdh',
    title: '购方地址电话',
    minWidth: 150,
  },
  {
    field: 'gmfkhh',
    title: '购方开户行',
    minWidth: 120,
  },
  {
    field: 'gmfyhzh',
    title: '购方银行账号',
    minWidth: 120,
  },
  {
    field: 'gmfsj',
    title: '购方手机',
    minWidth: 110,
  },
  {
    field: 'gmfemail',
    title: '购方邮箱',
    minWidth: 130,
  },
];

/**
 * 选择商品弹窗查询表单配置
 */
export const goodsQuerySchema = (): VbenFormSchema[] => [
  {
    component: 'Input',
    fieldName: 'spbm',
    label: '商品编码',
  },
  {
    component: 'Input',
    fieldName: 'xmmc',
    label: '项目名称',
  },
];

/**
 * 选择商品弹窗表格列配置
 */
export const goodsColumns: VxeGridProps['columns'] = [
  { type: 'radio', width: 60, fixed: 'left' },
  {
    field: 'spbm',
    title: '商品编码',
    minWidth: 150,
  },
  {
    field: 'zxbm',
    title: '自行编码',
    minWidth: 120,
  },
  {
    field: 'xmmc',
    title: '项目名称',
    minWidth: 150,
  },
  {
    field: 'ggxh',
    title: '规格型号',
    minWidth: 100,
  },
  {
    field: 'dw',
    title: '单位',
    minWidth: 80,
  },
  {
    field: 'xmdj',
    title: '单价',
    minWidth: 100,
  },
  {
    field: 'des',
    title: '说明',
    minWidth: 150,
  },
];
