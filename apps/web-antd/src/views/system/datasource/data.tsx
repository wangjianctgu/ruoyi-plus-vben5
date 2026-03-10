/**
 * 数据源管理 - 数据定义
 * 包含查询表单配置、表格列配置、新增/编辑表单配置
 */
import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { getPopupContainer } from '@vben/utils';

import { Tag } from 'ant-design-vue';

/**
 * 查询表单配置
 */
export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'ssId',
    label: '子系统ID',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: [
        { label: 'JDBC', value: 'JDBC' },
        { label: 'JNDI', value: 'JNDI' },
        { label: 'FACTORY', value: 'FACTORY' },
      ],
    },
    fieldName: 'dsType',
    label: '数据源类型',
  },
  {
    component: 'Input',
    fieldName: 'nameOrUrl',
    label: '名称或URL',
  },
  {
    component: 'Input',
    fieldName: 'dsName',
    label: '数据源名称',
  },
];

/**
 * 表格列配置
 */
export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60, fixed: 'left' },
  {
    title: '子系统ID',
    field: 'ssId',
    width: 100,
    fixed: 'left',
  },
  {
    title: '数据源类型',
    field: 'dsType',
    width: 100,
  },
  {
    title: '名称或URL',
    field: 'nameOrUrl',
    minWidth: 200,
    showOverflow: true,
  },
  {
    title: '数据源名称',
    field: 'dsName',
    width: 150,
  },
  {
    title: '驱动名称',
    field: 'driverName',
    width: 150,
    showOverflow: true,
  },
  {
    title: '用户名',
    field: 'jdbcUsername',
    width: 120,
  },
  {
    title: '是否启用',
    field: 'enable',
    width: 80,
    slots: {
      default: ({ row }) => {
        return row.enable === '1' ? (
          <Tag color="success">是</Tag>
        ) : (
          <Tag color="default">否</Tag>
        );
      },
    },
  },
  {
    title: '验证表名',
    field: 'validTable',
    width: 120,
    showOverflow: true,
  },
  {
    title: '初始化连接数',
    field: 'initialSize',
    width: 110,
  },
  {
    title: '最大连接数',
    field: 'maxActive',
    width: 100,
  },
  {
    title: '最大等待数',
    field: 'maxWait',
    width: 100,
  },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    resizable: false,
    width: 200,
  },
];

/**
 * 新增/编辑表单配置
 */
export const drawerSchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'logicId',
    label: '逻辑ID',
    dependencies: {
      show: () => false,
      triggerFields: [''],
    },
  },
  {
    component: 'Row',
    fieldName: 'row1',
    slots: { default: 'row1' },
  },
  {
    component: 'Input',
    fieldName: 'ssId',
    label: '子系统ID',
    rules: 'required',
    formItemClass: 'col-span-1',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: [
        { label: 'JDBC', value: 'JDBC' },
        { label: 'JNDI', value: 'JNDI' },
        { label: 'FACTORY', value: 'FACTORY' },
      ],
    },
    fieldName: 'dsType',
    label: '数据源类型',
    rules: 'selectRequired',
    formItemClass: 'col-span-1',
  },
  {
    component: 'Input',
    componentProps: {
      type: 'textarea',
      rows: 2,
    },
    fieldName: 'nameOrUrl',
    label: '名称或URL',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'dsName',
    label: '数据源名称',
  },
  {
    component: 'Input',
    fieldName: 'driverName',
    label: '驱动名称',
  },
  {
    component: 'Input',
    fieldName: 'jdbcUsername',
    label: '用户名',
  },
  {
    component: 'Input',
    fieldName: 'jdbcPassword',
    label: '密码',
    componentProps: {
      type: 'password',
    },
  },
  {
    component: 'Checkbox',
    componentProps: {
      trueValue: '1',
      falseValue: '0',
    },
    fieldName: 'enable',
    label: '是否可用',
    defaultValue: '1',
  },
  {
    component: 'Row',
    fieldName: 'row2',
    slots: { default: 'row2' },
  },
  {
    component: 'Input',
    fieldName: 'validTable',
    label: '验证表名',
    formItemClass: 'col-span-1',
  },
  {
    component: 'Input',
    fieldName: 'initialSize',
    label: '初始化连接数',
    formItemClass: 'col-span-1',
  },
  {
    component: 'Row',
    fieldName: 'row3',
    slots: { default: 'row3' },
  },
  {
    component: 'Input',
    fieldName: 'maxActive',
    label: '最大连接数',
    formItemClass: 'col-span-1',
  },
  {
    component: 'Input',
    fieldName: 'maxWait',
    label: '最大等待数',
    formItemClass: 'col-span-1',
  },
  {
    component: 'Custom',
    fieldName: 'testButton',
    formItemClass: 'col-span-2',
    dependencies: {
      show: () => true,
      triggerFields: [''],
    },
  },
];