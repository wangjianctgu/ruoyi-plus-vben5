import type { VbenFormSchema } from '@vben/common-ui';
import type { VxeGridPropTypes } from '#/adapter/vxe-table';

export const querySchema = (): VbenFormSchema[] => [
  {
    fieldName: 'transCode',
    label: '交易编码',
    component: 'Input',
    rules: '',
  },
  {
    fieldName: 'transName',
    label: '交易名称',
    component: 'Input',
    rules: '',
  },
  {
    fieldName: 'transType',
    label: '交易类型',
    component: 'Input',
    rules: '',
  },
  {
    fieldName: 'ioFlag',
    label: '进销项标识',
    component: 'Input',
    rules: '',
  },
];

export const modalSchema = (): VbenFormSchema[] => [
  {
    fieldName: 'transCode',
    label: '交易编码',
    component: 'Input',
    rules: 'required',
  },
  {
    fieldName: 'transType',
    label: '交易类型',
    component: 'Input',
    rules: 'required',
  },
  {
    fieldName: 'transName',
    label: '交易名称',
    component: 'Input',
    rules: 'required',
  },
  {
    fieldName: 'ioFlag',
    label: '进销项标识',
    component: 'Input',
    rules: 'required',
  },
  {
    fieldName: 'inputCodeNo',
    label: '分录代码编号',
    component: 'Input',
  },
  {
    fieldName: 'goodsId',
    label: '商品编码',
    component: 'Input',
  },
  {
    fieldName: 'goodsName',
    label: '项目名称',
    component: 'Input',
  },
  {
    fieldName: 'model',
    label: '规格型号',
    component: 'Input',
  },
  {
    fieldName: 'unit',
    label: '单位',
    component: 'Input',
  },
  {
    fieldName: 'price',
    label: '单价',
    component: 'InputNumber',
    componentProps: {
      style: { width: '100%' },
    },
  },
  {
    fieldName: 'des',
    label: '说明',
    component: 'Textarea',
  },
  {
    fieldName: 'remark',
    label: '备注',
    component: 'Textarea',
  },
];

export const columns: VxeGridPropTypes.Columns = [
  {
    title: '交易编码',
    field: 'transCode',
    minWidth: 150,
    fixed: 'left',
  },
  {
    title: '交易类型',
    field: 'transType',
    minWidth: 120,
    fixed: 'left',
  },
  {
    title: '交易名称',
    field: 'transName',
    minWidth: 350,
    fixed: 'left',
  },
  {
    title: '进销项标识',
    field: 'ioFlag',
    minWidth: 100,
  },
  {
    title: '分录代码编号',
    field: 'inputCodeNo',
    minWidth: 120,
  },
  {
    title: '商品编码',
    field: 'goodsId',
    minWidth: 150,
  },
  {
    title: '项目名称',
    field: 'goodsName',
    minWidth: 150,
  },
  {
    title: '规格型号',
    field: 'model',
    minWidth: 120,
  },
  {
    title: '单位',
    field: 'unit',
    minWidth: 100,
  },
  {
    title: '单价',
    field: 'price',
    minWidth: 100,
  },
  {
    title: '说明',
    field: 'des',
    minWidth: 150,
  },
  {
    title: '数据状态',
    field: 'datastatus',
    minWidth: 120,
  },
  {
    title: '校验状态',
    field: 'verifyStatus',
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
