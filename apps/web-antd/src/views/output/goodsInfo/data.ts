import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';
export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'spbm',
    label: '商品编码',
  },
  {
    component: 'Input',
    fieldName: 'zxbm',
    label: '自行编码',
  },
  {
    component: 'Input',
    fieldName: 'xmmc',
    label: '商品名称',
  },
  {
    component: 'Input',
    fieldName: 'ggxh',
    label: '规格型号',
  },
];
export const querySchemaModel: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'spbm',
    label: '商品编码',
  },
  {
    component: 'Input',
    fieldName: 'xmmc',
    label: '商品名称',
  },
];
export const columns: VxeGridProps['columns'] = [
  {
    type: 'checkbox',
    width: 60,
    fixed: 'left',
  },
  {
    title: ' 商品编码 ',
    field: 'spbm',
    width: 180,
    fixed: 'left',
  },
  {
    title: ' 自行编码 ',
    width: 80,
    field: 'zxbm',
  },
  {
    title: ' 项目名称 ',
    field: 'xmmc',
    width: 180,
  },
  {
    title: ' 规格型号 ',
    width: 80,
    field: 'ggxh',
  },
  {
    title: ' 单位 ',
    width: 80,
    field: 'dw',
  },
  {
    title: ' 单价 ',
    width: 80,
    field: 'xmdj',
  },
  {
    title: ' 关键字 ',
    width: 80,
    field: 'keyword',
  },
  {
    title: ' 说明 ',
    width: 80,
    field: 'des',
  },
  {
    title: ' 商品税目 ',
    width: 80,
    field: 'spsm',
  },
  // {
  //   title: ' 创建者 ',
  //   field: 'createBy',
  // },
  // {
  //   title: ' 创建时间 ',
  //   field: 'createTime',
  // }, {
  //   title: ' 更新者 ',
  //   field: 'updateBy',
  // }
  // , {
  //   title: ' 更新时间 ',
  //   field: 'updateTime',
  // },
  {
    title: ' 销方名称 ',
    field: 'deptNames',
    width: 280,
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

export const drawerSchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'spbm',
    label: '商品编号',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'xmmc',
    label: '项目名称',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'ggxh',
    label: '规格型号',
  },
  {
    component: 'Input',
    fieldName: 'dw',
    label: '单位',
  },
  {
    component: 'Input',
    fieldName: 'xmdj',
    label: '单价',
  },
  {
    component: 'Input',
    fieldName: 'keyword',
    label: '关键字',
  },
  {
    component: 'Input',
    fieldName: 'des',
    label: '说明',
  },
];
