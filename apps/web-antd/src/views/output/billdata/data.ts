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
    fieldName: 'xtly',
    label: '系统来源',
  },
  {
    component: 'Input',
    fieldName: 'ddh',
    label: '单据请求流水号',
  },
  {
    component: 'Input',
    fieldName: 'jylsh',
    label: '交易流水号',
  },
  {
    component: 'DatePicker',
    fieldName: 'jyrq',
    label: '交易日期',
    componentProps: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYYMMDD',
    },
  },
  {
    component: 'Input',
    fieldName: 'xsfnsrsbh',
    label: '销方识别号',
  },
  {
    component: 'Input',
    fieldName: 'xsfmc',
    label: '销方名称',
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
      options: getDictOptions('output_khlx'),
    },
    label: '购方客户类型',
  },
  {
    component: 'Select',
    fieldName: 'kplx',
    componentProps: {
      options: getDictOptions('output_kplx'),
    },
    label: '开票类型',
  },
  {
    component: 'Select',
    fieldName: 'fpzl',
    componentProps: {
      options: getDictOptions('output_fpzl'),
    },
    label: '发票种类',
  },
  {
    component: 'DatePicker',
    fieldName: 'qqrq',
    label: '请求日期',
    componentProps: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYYMMDD',
    },
  },
  {
    component: 'Select',
    fieldName: 'hsbz',
    componentProps: {
      options: getDictOptions('output_hsbz'),
    },
    label: '含税标志',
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
];

/**
 * 表格列配置
 */
export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60, fixed: 'left' },
  {
    field: 'ddh',
    title: '单据请求流水号',
    minWidth: 150,
    fixed: 'left',
  },
  {
    field: 'xtly',
    title: '系统来源',
    minWidth: 100,
  },
  {
    field: 'jylsh',
    title: '交易流水号',
    minWidth: 150,
  },
  {
    field: 'jyrq',
    title: '交易日期',
    minWidth: 100,
  },
  {
    field: 'xsfnsrsbh',
    title: '销方识别号',
    minWidth: 150,
  },
  {
    field: 'xsfmc',
    title: '销方名称',
    minWidth: 150,
  },
  {
    field: 'xsfdzdh',
    title: '销方地址电话',
    minWidth: 150,
  },
  {
    field: 'gmfmc',
    title: '购方名称',
    minWidth: 150,
  },
  {
    field: 'gmfnsrsbh',
    title: '购方识别号',
    minWidth: 150,
  },
  {
    field: 'gmfdzdh',
    title: '购方地址电话',
    minWidth: 150,
  },
  {
    field: 'khlx',
    title: '购方客户类型',
    minWidth: 120,
    slots: {
      default: ({ row }) => renderDict(row.khlx, 'output_khlx'),
    },
  },
  {
    field: 'qqrq',
    title: '请求日期',
    minWidth: 100,
  },
  {
    field: 'kplx',
    title: '开票类型',
    minWidth: 120,
    slots: {
      default: ({ row }) => renderDict(row.kplx, 'output_kplx'),
    },
  },
  {
    field: 'fpzl',
    title: '发票种类',
    minWidth: 120,
    slots: {
      default: ({ row }) => renderDict(row.fpzl, 'output_fpzl'),
    },
  },
  {
    field: 'jshj',
    title: '价税合计金额',
    minWidth: 120,
  },
  {
    field: 'hjje',
    title: '合计不含税金额',
    minWidth: 120,
  },
  {
    field: 'hjse',
    title: '合计税额',
    minWidth: 120,
  },
  {
    field: 'hsbz',
    title: '含税标志',
    minWidth: 100,
    slots: {
      default: ({ row }) => renderDict(row.hsbz, 'output_hsbz'),
    },
  },
  {
    field: 'spbm',
    title: '商品编码',
    minWidth: 150,
  },
  {
    field: 'xmmc',
    title: '项目名称',
    minWidth: 150,
  },
  {
    field: 'xmsl',
    title: '项目数量',
    minWidth: 100,
  },
  {
    field: 'xmdj',
    title: '项目单价',
    minWidth: 100,
  },
  {
    field: 'xmje',
    title: '项目金额',
    minWidth: 100,
  },
  {
    field: 'sl',
    title: '税率',
    minWidth: 80,
  },
  {
    field: 'se',
    title: '税额',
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
 * 表单弹窗配置
 */
export const drawerSchema = (): VbenFormSchema[] => [
  {
    component: 'Divider',
    fieldName: 'divider1',
    label: '基本信息',
    formItemClass: 'col-span-2',
  },
  {
    component: 'Input',
    fieldName: 'ddh',
    label: '单据请求流水号',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'xtly',
    label: '系统来源ID',
    rules: 'required',
  },
  {
    component: 'Textarea',
    fieldName: 'jylsh',
    label: '交易流水号',
    rules: 'required',
  },
  {
    component: 'DatePicker',
    fieldName: 'jyrq',
    label: '交易日期',
    componentProps: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYYMMDD',
    },
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'jylx',
    label: '交易类型',
    rules: 'required',
  },
  {
    component: 'Divider',
    fieldName: 'divider2',
    label: '销方信息',
    formItemClass: 'col-span-2',
  },
  {
    component: 'Input',
    fieldName: 'xsfnsrsbh',
    label: '销方识别号',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'xsfmc',
    label: '销方名称',
    rules: 'required',
  },
  {
    component: 'Textarea',
    fieldName: 'xsfdzdh',
    label: '销方地址电话',
    rules: 'required',
  },
  {
    component: 'Textarea',
    fieldName: 'xsfyhzh',
    label: '销方银行账号',
    rules: 'required',
  },
  {
    component: 'Divider',
    fieldName: 'divider3',
    label: '购方信息',
    formItemClass: 'col-span-2',
  },
  {
    component: 'Input',
    fieldName: 'gmfnsrsbh',
    label: '购方识别号',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'gmfmc',
    label: '购方名称',
    rules: 'required',
  },
  {
    component: 'Textarea',
    fieldName: 'gmfdzdh',
    label: '购方地址电话',
    rules: 'required',
  },
  {
    component: 'Textarea',
    fieldName: 'gmfyhzh',
    label: '购方银行账号',
  },
  {
    component: 'Input',
    fieldName: 'gmfkhh',
    label: '购方开户行',
  },
  {
    component: 'Select',
    fieldName: 'gmfxz',
    componentProps: {
      options: getDictOptions('output_gmfxz'),
    },
    label: '购方性质',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'gmfsj',
    label: '购方手机',
  },
  {
    component: 'Select',
    fieldName: 'xzbz',
    componentProps: {
      options: getDictOptions('output_xzbz'),
    },
    label: '现转标志',
    rules: 'required',
  },
  {
    component: 'Select',
    fieldName: 'khlx',
    componentProps: {
      options: getDictOptions('output_khlx'),
    },
    label: '购方客户类型',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'fkzh',
    label: '购方付款账号',
  },
  {
    component: 'Input',
    fieldName: 'fkmc',
    label: '购方付款名称',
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
    component: 'Divider',
    fieldName: 'divider4',
    label: '交易信息',
    formItemClass: 'col-span-2',
  },
  {
    component: 'Input',
    fieldName: 'kpr',
    label: '开票人',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'skr',
    label: '收款人',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'fhr',
    label: '复核人',
    rules: 'required',
  },
  {
    component: 'DatePicker',
    fieldName: 'qqrq',
    label: '请求日期',
    componentProps: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYYMMDD',
    },
    rules: 'required',
  },
  {
    component: 'DatePicker',
    fieldName: 'kfrq',
    label: '扣费日期',
    componentProps: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYYMMDD',
    },
  },
  {
    component: 'Input',
    fieldName: 'kflx',
    label: '扣费类型',
  },
  {
    component: 'Select',
    fieldName: 'kplx',
    componentProps: {
      options: getDictOptions('output_kplx'),
    },
    label: '开票类型',
    rules: 'required',
  },
  {
    component: 'Select',
    fieldName: 'fpzl',
    componentProps: {
      options: getDictOptions('output_fpzl'),
    },
    label: '发票种类',
    rules: 'required',
  },
  {
    component: 'Select',
    fieldName: 'qdbz',
    componentProps: {
      options: getDictOptions('output_qdbz'),
    },
    label: '清单标志',
    rules: 'required',
  },
  {
    component: 'Select',
    fieldName: 'hsbz',
    componentProps: {
      options: getDictOptions('output_hsbz'),
    },
    label: '含税标志',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'jshj',
    label: '价税合计金额',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'hjje',
    label: '合计不含税金额',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'hjse',
    label: '合计税额',
    rules: 'required',
  },
  {
    component: 'Divider',
    fieldName: 'divider5',
    label: '商品项目信息',
    formItemClass: 'col-span-2',
  },
  {
    component: 'Input',
    fieldName: 'xmmxxh',
    label: '项目明细序号',
    rules: 'required',
  },
  {
    component: 'Select',
    fieldName: 'fphxz',
    componentProps: {
      options: getDictOptions('output_fphxz'),
    },
    label: '发票行性质',
    rules: 'required',
  },
  {
    component: 'Textarea',
    fieldName: 'xmmc',
    label: '项目名称',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'dw',
    label: '计量单位',
  },
  {
    component: 'Input',
    fieldName: 'ggxh',
    label: '规格型号',
  },
  {
    component: 'Input',
    fieldName: 'xmsl',
    label: '项目数量',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'xmdj',
    label: '项目单价',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'xmje',
    label: '项目金额',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'sl',
    label: '税率',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'se',
    label: '税额',
    rules: 'required',
  },
  {
    component: 'Textarea',
    fieldName: 'spbm',
    label: '商品编码',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'yhzcbs',
    label: '优惠政策标识',
  },
  {
    component: 'Select',
    fieldName: 'lslbs',
    componentProps: {
      options: getDictOptions('output_lslbs'),
    },
    label: '零税率标识',
  },
  {
    component: 'Input',
    fieldName: 'zzstsgl',
    label: '增值税特殊管理',
  },
  {
    component: 'Input',
    fieldName: 'kce',
    label: '扣除额',
  },
  {
    component: 'Divider',
    fieldName: 'divider6',
    label: '其他信息',
    formItemClass: 'col-span-2',
  },
  {
    component: 'Input',
    fieldName: 'orgcode',
    label: '组织编码',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'opercode',
    label: '人员编码',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'swDh',
    label: '税务登记电话',
  },
  {
    component: 'Textarea',
    fieldName: 'swDz',
    label: '税务登记地址',
  },
  {
    component: 'Input',
    fieldName: 'jbYh',
    label: '基本存款银行',
  },
  {
    component: 'Input',
    fieldName: 'jbZh',
    label: '基本存款账户',
  },
  {
    component: 'Textarea',
    fieldName: 'bz',
    label: '备注',
    formItemClass: 'col-span-2',
  },
];