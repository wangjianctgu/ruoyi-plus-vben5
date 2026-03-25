import { h } from 'vue';

import type { VbenFormSchema } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

export const querySchema = (): VbenFormSchema[] => [
  { component: 'Input', fieldName: 'nsrsbh', label: '\u7eb3\u7a0e\u4eba\u8bc6\u522b\u53f7' },
  { component: 'Input', fieldName: 'username', label: '\u5f00\u7968\u4eba' },
  { component: 'Input', fieldName: 'warningPhone', label: '\u9884\u8b66\u4eba\u624b\u673a\u53f7' },
  { component: 'Input', fieldName: 'deptNo', label: '\u673a\u6784\u53f7' },
  { component: 'Input', fieldName: 'deptName', label: '\u673a\u6784\u540d\u79f0' },
];

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60, fixed: 'left' },
  { field: 'nsrsbh', title: '\u7eb3\u7a0e\u4eba\u8bc6\u522b\u53f7', minWidth: 180, fixed: 'left' },
  { field: 'username', title: '\u5f00\u7968\u4eba', minWidth: 110 },
  {
    field: 'password',
    title: '\u5f00\u7968\u4eba\u4fe1\u606f',
    minWidth: 95,
    slots: { default: () => '******' },
  },
  { field: 'availableCreditLine', title: '\u53ef\u7528\u6388\u4fe1\u989d\u5ea6', minWidth: 120 },
  { field: 'usedCreditLine', title: '\u5df2\u4f7f\u7528\u6388\u4fe1\u989d\u5ea6', minWidth: 120 },
  { field: 'totalCreditLine', title: '\u603b\u6388\u4fe1\u989d\u5ea6', minWidth: 120 },
  { field: 'warningQuota', title: '\u5b63\u5ea6\u9884\u8b66\u989d\u5ea6', minWidth: 110 },
  { field: 'warningPhone', title: '\u9884\u8b66\u4eba\u624b\u673a\u53f7', minWidth: 120 },
  { field: 'deptNo', title: '\u673a\u6784\u53f7', minWidth: 90 },
  { field: 'deptName', title: '\u673a\u6784\u540d\u79f0', minWidth: 140 },
  { field: 'remark', title: '\u5907\u6ce8', minWidth: 150, showOverflow: 'tooltip' },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '\u64cd\u4f5c',
    resizable: false,
    width: 'auto',
  },
];

export const drawerSchema = (): VbenFormSchema[] => [
  {
    component: 'Divider',
    label: '\u6570\u7535\u53d1\u7968\u989d\u5ea6\u4fe1\u606f',
    fieldName: 'divider1',
    formItemClass: 'col-span-2',
  },
  { component: 'Input', fieldName: 'nsrsbh', label: '\u7eb3\u7a0e\u4eba\u8bc6\u522b\u53f7', rules: 'required' },
  { component: 'Input', fieldName: 'username', label: '\u5f00\u7968\u4eba', rules: 'required' },
  {
    component: 'Input',
    fieldName: 'password',
    label: '\u5f00\u7968\u4eba\u4fe1\u606f',
    componentProps: { type: 'password' },
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'availableCreditLine',
    label: '\u53ef\u7528\u6388\u4fe1\u989d\u5ea6',
    componentProps: { disabled: true },
    dependencies: { show: ({ values }) => values.openType === 'update' },
  },
  {
    component: 'Input',
    fieldName: 'usedCreditLine',
    label: '\u5df2\u4f7f\u7528\u6388\u4fe1\u989d\u5ea6',
    componentProps: { disabled: true },
    dependencies: { show: ({ values }) => values.openType === 'update' },
  },
  {
    component: 'Input',
    fieldName: 'totalCreditLine',
    label: '\u603b\u6388\u4fe1\u989d\u5ea6',
    componentProps: { disabled: true },
    dependencies: { show: ({ values }) => values.openType === 'update' },
  },
  { component: 'Input', fieldName: 'warningQuota', label: '\u5b63\u5ea6\u9884\u8b66\u989d\u5ea6' },
  {
    component: 'Input',
    fieldName: 'warningPhone',
    label: '\u9884\u8b66\u4eba\u624b\u673a\u53f7',
    rules: [
      {
        pattern: /^1[3-9]\d{9}$/,
        message: '\u624b\u673a\u53f7\u683c\u5f0f\u4e0d\u6b63\u786e',
        trigger: 'blur',
      },
      'required',
    ],
  },
  { component: 'Input', fieldName: 'deptNo', label: '\u673a\u6784\u53f7', rules: 'required' },
  {
    component: 'Input',
    fieldName: 'deptName',
    label: '\u673a\u6784\u540d\u79f0',
    componentProps: { type: 'textarea' },
  },
  {
    component: 'Textarea',
    fieldName: 'remark',
    label: '\u5907\u6ce8',
    formItemClass: 'col-span-2',
  },
];

export const viewSchema = (): VbenFormSchema[] => [
  {
    component: 'Divider',
    label: '\u6570\u7535\u53d1\u7968\u989d\u5ea6\u4fe1\u606f',
    fieldName: 'divider1',
    formItemClass: 'col-span-2',
  },
  { component: 'Input', fieldName: 'nsrsbh', label: '\u7eb3\u7a0e\u4eba\u8bc6\u522b\u53f7', componentProps: { disabled: true } },
  { component: 'Input', fieldName: 'username', label: '\u5f00\u7968\u4eba', componentProps: { disabled: true } },
  {
    component: 'Input',
    fieldName: 'password',
    label: '\u5f00\u7968\u4eba\u4fe1\u606f',
    componentProps: { disabled: true },
    slots: { default: () => '******' },
  },
  { component: 'Input', fieldName: 'availableCreditLine', label: '\u53ef\u7528\u6388\u4fe1\u989d\u5ea6', componentProps: { disabled: true } },
  { component: 'Input', fieldName: 'usedCreditLine', label: '\u5df2\u4f7f\u7528\u6388\u4fe1\u989d\u5ea6', componentProps: { disabled: true } },
  { component: 'Input', fieldName: 'totalCreditLine', label: '\u603b\u6388\u4fe1\u989d\u5ea6', componentProps: { disabled: true } },
  { component: 'Input', fieldName: 'warningQuota', label: '\u5b63\u5ea6\u9884\u8b66\u989d\u5ea6', componentProps: { disabled: true } },
  { component: 'Input', fieldName: 'warningPhone', label: '\u9884\u8b66\u4eba\u624b\u673a\u53f7', componentProps: { disabled: true } },
  { component: 'Input', fieldName: 'deptNo', label: '\u673a\u6784\u53f7', componentProps: { disabled: true } },
  { component: 'Input', fieldName: 'deptName', label: '\u673a\u6784\u540d\u79f0', componentProps: { disabled: true } },
  {
    component: 'Input',
    fieldName: 'remark',
    label: '\u5907\u6ce8',
    componentProps: { disabled: true },
    formItemClass: 'col-span-2',
  },
];

export const loginSchema = (): VbenFormSchema[] => [
  {
    component: 'Divider',
    label: '\u673a\u6784\u767b\u5f55\u4fe1\u606f',
    fieldName: 'divider1',
    formItemClass: 'col-span-2',
  },
  { component: 'Input', fieldName: 'deptNo', label: '\u673a\u6784\u53f7', componentProps: { disabled: true }, formItemClass: 'col-span-2' },
  { component: 'Input', fieldName: 'deptName', label: '\u673a\u6784\u540d\u79f0', componentProps: { disabled: true }, formItemClass: 'col-span-2' },
  { component: 'Input', fieldName: 'nsrsbh', label: '\u7eb3\u7a0e\u4eba\u8bc6\u522b\u53f7', componentProps: { disabled: true }, formItemClass: 'col-span-2' },
  { component: 'Input', fieldName: 'username', label: '\u5f00\u7968\u4eba', componentProps: { disabled: true }, formItemClass: 'col-span-2' },
  { component: 'Input', fieldName: 'password', label: '\u5f00\u7968\u4eba\u4fe1\u606f', componentProps: { type: 'password' }, rules: 'required', formItemClass: 'col-span-2' },
  { component: 'Input', fieldName: 'sms', label: '\u77ed\u4fe1\u9a8c\u8bc1\u7801', rules: 'required', formItemClass: 'col-span-2' },
];

export const faceAuthSchema = (): VbenFormSchema[] => [
  {
    component: 'Divider',
    label: '\u8eab\u4efd\u4fe1\u606f',
    fieldName: 'divider1',
    formItemClass: 'col-span-2',
  },
  { component: 'Input', fieldName: 'deptNo', label: '\u673a\u6784\u53f7', componentProps: { disabled: true } },
  { component: 'Input', fieldName: 'deptName', label: '\u673a\u6784\u540d\u79f0', componentProps: { disabled: true } },
  { component: 'Input', fieldName: 'nsrsbh', label: '\u7eb3\u7a0e\u4eba\u8bc6\u522b\u53f7', componentProps: { disabled: true } },
  { component: 'Input', fieldName: 'username', label: '\u5f00\u7968\u4eba', componentProps: { disabled: true } },
  {
    component: 'Divider',
    label: '\u8bf7\u6253\u5f00\u7a0e\u5c40APP\u8fdb\u884c\u626b\u7801\u4eba\u8138\u8ba4\u8bc1',
    fieldName: 'divider2',
    formItemClass: 'col-span-2',
  },
  {
    component: 'Input',
    fieldName: 'ewmBase64',
    label: '\u4e8c\u7ef4\u7801',
    componentProps: { disabled: true },
    formItemClass: 'col-span-2',
    slots: {
      default: ({ model }) => {
        if (!model.ewmBase64) return '';
        return h('img', {
          src: model.ewmBase64,
          alt: '\u4e8c\u7ef4\u7801',
          style: 'width: 200px; height: 200px;',
        });
      },
    },
  },
  {
    component: 'Input',
    fieldName: 'rzresult',
    label: '\u8ba4\u8bc1\u7ed3\u679c',
    componentProps: { disabled: true },
    formItemClass: 'col-span-2',
    dependencies: { show: ({ model }) => Boolean(model.rzresult) },
  },
];
