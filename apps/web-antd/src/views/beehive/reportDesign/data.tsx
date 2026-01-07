import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { getPopupContainer } from '@vben/utils';

import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';

/**
 * 查询表单配置
 */
export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    componentProps: {
      placeholder: '请输入报表编号',
    },
    fieldName: 'reportId',
    label: '报表编号',
  },
  {
    component: 'Input',
    componentProps: {
      placeholder: '请输入报表名称',
    },
    fieldName: 'reportName',
    label: '报表名称',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('beehive_report_freqence'),
      placeholder: '请选择频度',
      showSearch: true,
      allowClear: true,
    },
    fieldName: 'reportFreqence',
    label: '频度',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('beehive_report_batch'),
      placeholder: '请选择批次',
      showSearch: true,
      allowClear: true,
    },
    fieldName: 'reportBatch',
    label: '批次',
  },
  {
    component: 'Checkbox',
    fieldName: 'isIncludeExtRp',
    label: '',
    renderComponentContent: () => ({
      default: () => '包含衍生报表',
    }),
    defaultValue: false,
  },
];

/**
 * 表格列配置
 */
export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 50, fixed: 'left' },
  { type: 'seq', title: '序号', width: 60 },
  {
    field: 'reportId',
    title: '报表编号',
    minWidth: 150,
    showOverflow: true,
  },
  {
    field: 'reportName',
    title: '报表名称',
    minWidth: 200,
    showOverflow: true,
  },
  {
    field: 'reportFreqence',
    title: '频度',
    width: 100,
    slots: {
      default: ({ row }) =>
        renderDict(row.reportFreqence, 'beehive_report_freqence'),
    },
  },
  {
    field: 'baseUnit',
    title: '单位',
    width: 100,
    slots: {
      default: ({ row }) => renderDict(row.baseUnit, 'beehive_base_unit'),
    },
  },
  {
    field: 'precisionNum',
    title: '精度',
    width: 80,
    align: 'center',
  },
  {
    field: 'reportBatch',
    title: '批次',
    width: 100,
    slots: {
      default: ({ row }) => renderDict(row.reportBatch, 'beehive_report_batch'),
    },
  },
  {
    field: 'isIncludeExtRp',
    title: '衍生报表',
    width: 100,
    slots: {
      default: ({ row }) =>
        renderDict(row.isIncludeExtRp, 'beehive_is_include_ext_rp'),
    },
  },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    width: 160,
  },
];

/**
 * 报表信息弹窗表单配置
 */
export const reportInfoSchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'reportId',
    label: '报表编号',
    componentProps: {
      disabled: true,
    },
  },
  {
    component: 'Input',
    fieldName: 'reportName',
    label: '报表名称',
    rules: 'required',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('beehive_report_freqence'),
      placeholder: '请选择频度',
    },
    fieldName: 'reportFreqence',
    label: '频度',
    rules: 'required',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('beehive_report_batch'),
      placeholder: '请选择批次',
    },
    fieldName: 'reportBatch',
    label: '批次',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('beehive_base_unit'),
      placeholder: '请选择单位',
    },
    fieldName: 'baseUnit',
    label: '基础单位',
  },
  {
    component: 'InputNumber',
    componentProps: {
      min: 0,
      max: 6,
      precision: 0,
    },
    fieldName: 'precisionNum',
    label: '精度',
  },
  {
    component: 'InputNumber',
    componentProps: {
      min: 0,
      precision: 2,
    },
    fieldName: 'tolerance',
    label: '容差',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('beehive_length_flag'),
      placeholder: '请选择',
    },
    fieldName: 'lengthFlag',
    label: '变长表',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('beehive_system_flag'),
      placeholder: '请选择',
    },
    fieldName: 'systemFlag',
    label: '制度报表',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('beehive_save_type'),
      placeholder: '请选择',
    },
    fieldName: 'saveType',
    label: '保存类型',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('beehive_can_force_submit'),
      placeholder: '请选择',
    },
    fieldName: 'canForceSubmit',
    label: '允许强制提交',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('beehive_need_total_verify'),
      placeholder: '请选择',
    },
    fieldName: 'needTotalVerify',
    label: '总分校验',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('beehive_auot_pages'),
      placeholder: '请选择',
    },
    fieldName: 'auotPages',
    label: '自动分页',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('beehive_analyze_online'),
      placeholder: '请选择',
    },
    fieldName: 'analyzeOnline',
    label: '在线分析',
  },
  {
    component: 'Input',
    fieldName: 'baseReport',
    label: '基础报表',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('beehive_br_para1'),
      placeholder: '请选择',
    },
    fieldName: 'brPara1',
    label: '$p1参数',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('beehive_br_para2'),
      placeholder: '请选择',
    },
    fieldName: 'brPara2',
    label: '$p2参数',
  },
  {
    component: 'Input',
    fieldName: 'status1',
    label: '主责部门',
  },
];

/**
 * 模板导入表单配置
 */
export const templateImportSchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'reportId',
    label: '报表编号',
    rules: 'required',
    componentProps: {
      placeholder: '请输入报表编号',
    },
  },
  {
    component: 'DatePicker',
    fieldName: 'startDate',
    label: '启用时间',
    rules: 'required',
    componentProps: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD',
      style: { width: '100%' },
    },
    defaultValue: '2000-01-01',
  },
];

/**
 * 制度升级表单配置
 */
export const beeUploadSchema: FormSchemaGetter = () => [
  {
    component: 'Checkbox',
    fieldName: 'initValue',
    label: '设置初始值',
    defaultValue: false,
  },
  {
    component: 'InputNumber',
    fieldName: 'precisionNum',
    label: '精度',
    componentProps: {
      min: 0,
      max: 6,
      precision: 0,
    },
    defaultValue: 2,
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('beehive_base_unit'),
      placeholder: '请选择单位',
    },
    fieldName: 'baseUnit',
    label: '单位',
    defaultValue: '0',
  },
  {
    component: 'RadioGroup',
    fieldName: 'coverOrskip',
    label: '口径处理',
    componentProps: {
      options: [
        { label: '覆盖原有口径', value: 'cover' },
        { label: '更新原有口径', value: 'update' },
        { label: '跳过原有口径', value: 'skip' },
      ],
    },
    defaultValue: 'cover',
  },
  {
    component: 'Checkbox',
    fieldName: 'copyFormula',
    label: '自定义公式',
    defaultValue: true,
  },
  {
    component: 'Checkbox',
    fieldName: 'copyReadOnly',
    label: '单元格编辑状态',
    defaultValue: false,
  },
  {
    component: 'Checkbox',
    fieldName: 'copyPrecisionNum',
    label: '单元格精度',
    defaultValue: false,
  },
];

/**
 * 历史口径导入表单配置
 */
export const historyImportSchema: FormSchemaGetter = () => [
  {
    component: 'RadioGroup',
    fieldName: 'coverOrskip',
    label: '口径处理',
    componentProps: {
      options: [
        { label: '覆盖原有口径', value: 'cover' },
        { label: '跳过原有口径', value: 'skip' },
      ],
    },
    defaultValue: 'cover',
  },
];

/**
 * 公式导入表单配置
 */
export const formulaImportSchema: FormSchemaGetter = () => [
  {
    component: 'RadioGroup',
    fieldName: 'flag',
    label: '导入方式',
    componentProps: {
      options: [
        { label: '增量导入', value: 'add' },
        { label: '全量导入', value: 'full' },
      ],
    },
    defaultValue: 'add',
  },
];
