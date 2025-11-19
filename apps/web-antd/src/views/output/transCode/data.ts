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
    fieldName: 'transType',
    label: '交易类型',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_TRANS_TYPE),
    },
  },
  {
    fieldName: 'transName',
    label: '交易名称',
    component: 'Input',
  },
  {
    fieldName: 'spbm',
    label: '商品编码',
    component: 'Input',
  },
  {
    fieldName: 'goodsName',
    label: '商品名称',
    component: 'Input',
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
export const querySchemaModal = (): VbenFormSchema[] => [
  {
    fieldName: 'transCode',
    label: '交易编码',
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
    fieldName: 'transName',
    label: '交易名称',
    component: 'Input',
  },
];
export const modalSchema = (): VbenFormSchema[] => [
  {
    component: 'Divider',
    label: '交易编码信息',
    fieldName: 'divider1',
    formItemClass: 'col-span-2',
    componentProps: {
      orientation: 'default',
    },
  },
  {
    fieldName: 'transCode',
    label: '交易编码',
    component: 'Input',
    rules: 'required',
  },
  {
    fieldName: 'transType',
    label: '交易类型',
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_TRANS_TYPE),
      style: { width: '100%' },
    },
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
    component: 'Select',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_IO_FLAG),
      style: { width: '100%' },
    },
    rules: 'required',
  },
  {
    fieldName: 'inputCodeNo',
    label: '分录代码编号',
    component: 'Input',
  },
  {
    fieldName: 'remark',
    label: '备注',
    component: 'Textarea',
  },
  {
    component: 'Divider',
    label: '货物商品信息',
    fieldName: 'divider2',
    formItemClass: 'col-span-2',
    componentProps: {
      orientation: '',
    },
  },
  {
    fieldName: 'goodsId',
    label: '商品编号',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
    rules: 'required',
  },
  {
    fieldName: 'goodsName',
    label: '项目名称',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
    rules: 'required',
  },
  {
    fieldName: 'model',
    label: '规格型号',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'unit',
    label: '单位',
    component: 'Input',
    componentProps: {
      disabled: true,
    },
  },
  {
    fieldName: 'price',
    label: '单价',
    component: 'InputNumber',
    componentProps: {
      style: { width: '100%' },
      disabled: true,
    },
  },
  {
    fieldName: 'des',
    label: '说明',
    component: 'Textarea',
    componentProps: {
      disabled: true,
    },
  },
  {
    component: 'Divider',
    label: '其他信息',
    fieldName: 'divider3',
    formItemClass: 'col-span-2',
    componentProps: {
      orientation: 'center',
    },
  },
  {
    fieldName: 'dataSource',
    label: '数据来源',
    component: 'Select',
    formItemClass: 'col-span-2',
    componentProps: {
      options: getDictOptions(DictEnum.OUTPUT_DATA_SOURCE),
      style: { width: '40.5%' },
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
    slots: {
      default: ({ row }) => {
        return renderDict(row.verifyStatus, DictEnum.OUTPUT_VERIFY_STATUS);
      },
    },
    fixed: 'left',
  },
  {
    title: '数据状态',
    field: 'datastatus',
    minWidth: 120,
    slots: {
      default: ({ row }) => {
        return renderDict(row.datastatus, DictEnum.OUTPUT_DATASTATUS1);
      },
    },
    fixed: 'left',
  },
  {
    title: '交易编码',
    field: 'transCode',
    minWidth: 150,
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
    title: '交易名称',
    field: 'transName',
    minWidth: 350,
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
    title: '说明',
    field: 'des',
    minWidth: 150,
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
