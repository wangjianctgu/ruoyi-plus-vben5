import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { getPopupContainer } from '@vben/utils';

import { Tag } from 'ant-design-vue';

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'taskId',
    label: '任务编码',
  },
  {
    component: 'Input',
    fieldName: 'taskName',
    label: '任务名称',
  },
  {
    component: 'Select',
    componentProps: {
      options: [
        { label: '文件抽取', value: '1' },
        { label: '文件导出', value: '2' },
        { label: '数据库抽取', value: '4' },
        { label: 'FTP取文件', value: '3' },
        { label: '存储过程', value: '5' },
        { label: '操作系统批处理脚本', value: '6' },
        { label: 'ORACLE SQLLOADER', value: '7' },
        { label: 'Excel抽取', value: '8' },
        { label: 'java脚本', value: '9' },
        { label: '纯java脚本', value: '10' },
        { label: 'KettleJob', value: '11' },
        { label: 'djob-owlJob', value: '12' },
        { label: 'sqlList', value: '13' },
        { label: '数据转换', value: '14' },
      ],
      getPopupContainer,
    },
    fieldName: 'taskType',
    label: '任务类型',
  },
];

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60 ,fixed: 'left'},
  {
    title: '任务编码',
    field: 'taskId',
    width: 220,
    fixed: 'left',
  },
  {
    title: '任务名称',
    field: 'taskName',
    minWidth: 200,
  },
  {
    title: '任务类型',
    field: 'taskType',
    width: 120,
    slots: {
      default: ({ row }) => {
        const taskTypeMap: Record<string, string> = {
          '1': '文件抽取',
          '2': '文件导出',
          '4': '数据库抽取',
          '3': 'FTP取文件',
          '5': '存储过程',
          '6': '操作系统批处理脚本',
          '7': 'ORACLE SQLLOADER',
          '8': 'Excel抽取',
          '9': 'java脚本',
          '10': '纯java脚本',
          '11': 'KettleJob',
          '12': 'djob-owlJob',
          '13': 'sqlList',
          '14': '数据转换',
        };
        const label = taskTypeMap[row.taskType] || row.taskType;
        return <Tag color="processing">{label}</Tag>;
      },
    },
  },
  {
    title: 'ok文件标识类型',
    field: 'checkFlagType',
    width: 150,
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
