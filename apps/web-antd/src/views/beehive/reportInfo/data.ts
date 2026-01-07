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
    fieldName: 'reportId',
    label: '报表编号',
    componentProps: {
      placeholder: '请输入报表编号',
    },
  },
  {
    component: 'Input',
    fieldName: 'reportAliasId',
    label: '报表别名',
    componentProps: {
      placeholder: '请输入报表别名',
    },
  },
  {
    component: 'Input',
    fieldName: 'caliber',
    label: '口径',
    componentProps: {
      placeholder: '请输入口径',
    },
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('beehive_report_type'),
      placeholder: '请选择报表类型',
    },
    fieldName: 'reportType',
    label: '报表类型',
  },
];

/**
 * 表格列配置
 */
export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60 },
  {
    field: 'reportId',
    title: '报表编号',
    minWidth: 120,
    showOverflow: true,
  },
  {
    field: 'reportAliasId',
    title: '报表别名',
    minWidth: 120,
    showOverflow: true,
  },
  {
    field: 'excelRepId',
    title: 'EXCEL属性RepId',
    minWidth: 130,
    showOverflow: true,
  },
  {
    field: 'reportVersion',
    title: '报表版本',
    minWidth: 100,
    showOverflow: true,
  },
  {
    field: 'crcyNm',
    title: '币种名称',
    minWidth: 100,
    showOverflow: true,
  },
  {
    field: 'caliber',
    title: '口径',
    minWidth: 100,
    showOverflow: true,
  },
  {
    field: 'reportType',
    title: '报表类型',
    minWidth: 100,
    slots: {
      default: ({ row }) => {
        return renderDict(row.reportType, 'beehive_report_type');
      },
    },
  },
  {
    field: 'groupCount',
    title: '分组数',
    width: 80,
    align: 'center',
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
 * 抽屉表单配置
 */
export const drawerSchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'reportId',
    label: '报表编号',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'reportAliasId',
    label: '报表别名',
  },
  {
    component: 'Input',
    fieldName: 'excelRepId',
    label: 'EXCEL属性RepId',
  },
  {
    component: 'Input',
    fieldName: 'reportVersion',
    label: '报表版本',
  },
  {
    component: 'Input',
    fieldName: 'crcyNm',
    label: '币种名称',
  },
  {
    component: 'Input',
    fieldName: 'caliber',
    label: '口径',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('beehive_report_type'),
      placeholder: '请选择报表类型',
    },
    fieldName: 'reportType',
    label: '报表类型',
  },
  {
    component: 'InputNumber',
    fieldName: 'groupCount',
    label: '分组数',
    componentProps: {
      min: 0,
      max: 5,
      precision: 0,
    },
  },
  {
    component: 'InputNumber',
    fieldName: 'g1',
    label: '分组1',
    componentProps: {
      precision: 0,
    },
  },
  {
    component: 'InputNumber',
    fieldName: 'g2',
    label: '分组2',
    componentProps: {
      precision: 0,
    },
  },
  {
    component: 'InputNumber',
    fieldName: 'g3',
    label: '分组3',
    componentProps: {
      precision: 0,
    },
  },
  {
    component: 'InputNumber',
    fieldName: 'g4',
    label: '分组4',
    componentProps: {
      precision: 0,
    },
  },
  {
    component: 'InputNumber',
    fieldName: 'g5',
    label: '分组5',
    componentProps: {
      precision: 0,
    },
  },
  {
    component: 'Textarea',
    fieldName: 'remark',
    formItemClass: 'items-start col-span-2',
    label: '备注',
  },
];
