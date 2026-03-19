import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { renderDict } from '#/utils/render';
import { getDictOptions } from '#/utils/dict';

/**
 * 查询表单配置
 */
export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'verifySqlNo',
    label: 'SQL规则编号',
  },
  {
    component: 'Input',
    fieldName: 'verifySqlName',
    label: 'SQL规则名称',
  },
  {
    component: 'Input',
    fieldName: 'verifySql',
    label: 'SQL规则',
  },
  {
    component: 'Input',
    fieldName: 'verifySqlMessage',
    label: 'SQL规则错误提示',
  },
  {
    component: 'Select',
    componentProps: {
      options: getDictOptions('dict_verify_sql_type'),
    },
    fieldName: 'verifySqlType',
    label: '校验类型',
  },
];

/**
 * 表格列配置
 */
export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60 },
  {
    title: 'SQL规则编号',
    field: 'verifySqlNo',
    width: 180,
    showOverflow: 'tooltip',
  },
  {
    title: 'SQL规则名称',
    field: 'verifySqlName',
    width: 200,
    showOverflow: 'tooltip',
  },
  {
    title: 'SQL规则',
    field: 'verifySql',
    width: 300,
    showOverflow: 'tooltip',
  },
  {
    title: 'SQL规则错误提示',
    field: 'verifySqlMessage',
    width: 200,
    showOverflow: 'tooltip',
  },
  {
    title: '校验类型',
    field: 'verifySqlType',
    width: 120,
    slots: {
      default: ({ row }) => {
        return renderDict(row.verifySqlType, 'dict_verify_sql_type');
      },
    },
  },
  {
    title: '是否含有参数',
    field: 'ifVerifyParams',
    width: 120,
    slots: {
      default: ({ row }) => {
        return renderDict(row.ifVerifyParams, 'dict_if_verify_params');
      },
    },
  },
  {
    title: '排序',
    field: 'sort',
    width: 80,
  },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    resizable: false,
    width: 160,
  },
];