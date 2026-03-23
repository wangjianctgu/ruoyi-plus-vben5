import type { VbenFormSchema } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { DictEnum } from '@vben/constants';

import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';

/**
 * 构建发票明细查询表单 Schema
 */
export function buildBillItemInfoQuerySchema(): VbenFormSchema[] {
  return [
    { component: 'Input', fieldName: 'billId', label: '票据编号' },
    { component: 'Input', fieldName: 'billItemId', label: '票据明细编号' },
    { component: 'Input', fieldName: 'spbm', label: '商品编码' },
    { component: 'Input', fieldName: 'xmmc', label: '项目名称' },
    { component: 'Input', fieldName: 'ggxh', label: '规格型号' },
    {
      component: 'Select',
      fieldName: 'hsbz',
      label: '含税标志',
      componentProps: { options: getDictOptions(DictEnum.OUTPUT_TAX_FLAG) },
    },
  ];
}

/**
 * 构建发票明细表格列
 */
export function buildBillItemInfoColumns(
  actionWidth: number = 160,
): VxeGridProps['columns'] {
  return [
    { type: 'checkbox', width: 56, fixed: 'left' },
    { field: 'billId', title: '票据编号', minWidth: 160 },
    { field: 'billItemId', title: '票据明细编号', minWidth: 180 },
    { field: 'spbm', title: '商品编码', minWidth: 140 },
    { field: 'zxbm', title: '自行编码', minWidth: 100 },
    { field: 'xmmc', title: '项目名称', minWidth: 180 },
    { field: 'ggxh', title: '规格型号', minWidth: 120 },
    { field: 'dw', title: '计量单位', minWidth: 100 },
    { field: 'xmsl', title: '项目数量', minWidth: 100 },
    { field: 'xmdj', title: '项目单价', minWidth: 120 },
    { field: 'xmje', title: '项目金额', minWidth: 120 },
    { field: 'se', title: '税额', minWidth: 120 },
    { field: 'sl', title: '税率', minWidth: 100 },
    {
      field: 'hsbz',
      title: '含税标志',
      minWidth: 100,
      slots: {
        default: ({ row }) => renderDict(row.hsbz, DictEnum.OUTPUT_TAX_FLAG),
      },
    },
    {
      field: 'fphxz',
      title: '发票行性质',
      minWidth: 120,
      slots: {
        default: ({ row }) => renderDict(row.fphxz, 'dic_fphxz'),
      },
    },
    { field: 'spfwjc', title: '商品服务简称', minWidth: 140 },
    { field: 'bz', title: '备注', minWidth: 180 },
    {
      field: 'action',
      title: '操作',
      fixed: 'right',
      width: actionWidth,
      slots: { default: 'action' },
    },
  ];
}

/**
 * 构建发票明细详情表单 Schema
 */
export function buildBillItemInfoDetailSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Divider',
      fieldName: 'baseDivider',
      label: '基本信息',
      formItemClass: 'col-span-2',
    },
    { component: 'Input', fieldName: 'billId', label: '票据编号' },
    { component: 'Input', fieldName: 'billItemId', label: '票据明细编号' },
    { component: 'Input', fieldName: 'spbm', label: '商品编码' },
    { component: 'Input', fieldName: 'zxbm', label: '自行编码' },
    { component: 'Input', fieldName: 'xmmc', label: '项目名称' },
    { component: 'Input', fieldName: 'ggxh', label: '规格型号' },
    { component: 'Input', fieldName: 'dw', label: '计量单位' },
    { component: 'Input', fieldName: 'spsm', label: '商品税目' },
    {
      component: 'Divider',
      fieldName: 'amountDivider',
      label: '金额信息',
      formItemClass: 'col-span-2',
    },
    { component: 'Input', fieldName: 'xmsl', label: '项目数量' },
    { component: 'Input', fieldName: 'xmdj', label: '项目单价' },
    { component: 'Input', fieldName: 'xmje', label: '项目金额' },
    { component: 'Input', fieldName: 'se', label: '税额' },
    { component: 'Input', fieldName: 'sl', label: '税率' },
    {
      component: 'Select',
      fieldName: 'hsbz',
      label: '含税标志',
      componentProps: { options: getDictOptions(DictEnum.OUTPUT_TAX_FLAG) },
    },
    {
      component: 'Divider',
      fieldName: 'taxDivider',
      label: '税务信息',
      formItemClass: 'col-span-2',
    },
    {
      component: 'Select',
      fieldName: 'fphxz',
      label: '发票行性质',
      componentProps: { options: getDictOptions('dic_fphxz') },
    },
    { component: 'Input', fieldName: 'yhzcbs', label: '优惠政策标识' },
    {
      component: 'Select',
      fieldName: 'lslbs',
      label: '零税率标识',
      componentProps: { options: getDictOptions('dic_lslbs') },
    },
    { component: 'Input', fieldName: 'zzstsgl', label: '增值税特殊管理' },
    { component: 'Input', fieldName: 'kce', label: '扣除额' },
    { component: 'Input', fieldName: 'spfwjc', label: '商品服务简称' },
    { component: 'Textarea', fieldName: 'bz', label: '备注', formItemClass: 'col-span-2' },
  ];
}
