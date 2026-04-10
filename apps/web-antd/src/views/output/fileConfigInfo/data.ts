import type { VbenFormSchema } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { renderDict } from '#/utils/render';

/**
 * 查询表单配置
 */
export const querySchema = (): VbenFormSchema[] => [
  {
    component: 'Input',
    fieldName: 'name',
    label: '名称',
  },
  {
    component: 'Select',
    fieldName: 'serverEnvType',
    componentProps: {
      options: [
        { label: '开发环境', value: 'dev' },
        { label: '测试环境', value: 'test' },
        { label: 'UAT环境', value: 'uat' },
        { label: '生产环境', value: 'prod' },
      ],
    },
    label: '服务器环境类型',
  },
  {
    component: 'Select',
    fieldName: 'isEnable',
    componentProps: {
      options: [
        { label: '否', value: '0' },
        { label: '是', value: '1' },
      ],
    },
    label: '是否启用',
  },
];

/**
 * 表格列配置
 */
export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60, fixed: 'left' },
  {
    field: 'fileConfigId',
    title: 'ID',
    visible: false,
  },
  {
    field: 'name',
    title: '名称',
    minWidth: 150,
    fixed: 'left',
  },
  {
    field: 'ip',
    title: 'IP',
    minWidth: 120,
  },
  {
    field: 'port',
    title: '端口',
    minWidth: 80,
  },
  {
    field: 'serverEnvType',
    title: '服务器环境类型',
    minWidth: 120,
    slots: {
      default: ({ row }) => {
        const typeMap: Record<string, string> = {
          dev: '开发环境',
          test: '测试环境',
          uat: 'UAT环境',
          prod: '生产环境',
        };
        return typeMap[row.serverEnvType] || row.serverEnvType;
      },
    },
  },
  {
    field: 'cvsFilesPath',
    title: '文件地址',
    minWidth: 180,
  },
  {
    field: 'outputFilesPath',
    title: '文件挂载地址',
    minWidth: 180,
  },
  {
    field: 'isEnable',
    title: '是否启用',
    minWidth: 80,
    slots: {
      default: ({ row }) => {
        const enableMap: Record<string, string> = {
          '0': '否',
          '1': '是',
        };
        return enableMap[row.isEnable] || row.isEnable;
      },
    },
  },
  {
    field: 'remark',
    title: '备注',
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

/**
 * 表单弹窗配置
 */
export const drawerSchema = (): VbenFormSchema[] => [
  {
    component: 'Input',
    fieldName: 'name',
    label: '名称',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'ip',
    label: '服务器IP',
  },
  {
    component: 'Input',
    fieldName: 'port',
    label: '服务器端口',
  },
  {
    component: 'Select',
    fieldName: 'serverEnvType',
    componentProps: {
      options: [
        { label: '开发环境', value: 'dev' },
        { label: '测试环境', value: 'test' },
        { label: 'UAT环境', value: 'uat' },
        { label: '生产环境', value: 'prod' },
      ],
    },
    label: '服务器环境类型',
  },
  {
    component: 'Textarea',
    fieldName: 'cvsFilesPath',
    label: '文件地址',
    rules: 'required',
  },
  {
    component: 'Textarea',
    fieldName: 'outputFilesPath',
    label: '文件挂载地址',
  },
  {
    component: 'Select',
    fieldName: 'isEnable',
    componentProps: {
      options: [
        { label: '否', value: '0' },
        { label: '是', value: '1' },
      ],
    },
    label: '是否启用',
    rules: 'required',
  },
  {
    component: 'Textarea',
    fieldName: 'remark',
    label: '备注',
  },
];