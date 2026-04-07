import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { h } from 'vue';

import { Tag } from 'ant-design-vue';

/**
 * 查询表单配置
 */
export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'taxpayerNo',
    label: '纳税人识别号',
    componentProps: {
      placeholder: '请输入纳税人识别号',
    },
  },
  {
    component: 'Input',
    fieldName: 'moduleCode',
    label: '模块编码',
    componentProps: {
      placeholder: '请输入模块编码',
    },
  },
  {
    component: 'Input',
    fieldName: 'requestServer',
    label: '服务提供方',
    componentProps: {
      placeholder: '请输入服务提供方',
    },
  },
  {
    component: 'Input',
    fieldName: 'requestType',
    label: '接口编码',
    componentProps: {
      placeholder: '请输入接口编码',
    },
  },
  {
    component: 'Select',
    fieldName: 'requestStatus',
    label: '请求状态',
    componentProps: {
      options: [
        { label: '成功(200)', value: '200' },
        { label: '失败(500)', value: '500' },
        { label: '不可用(503)', value: '503' },
      ],
      placeholder: '请选择请求状态',
      allowClear: true,
    },
  },
  {
    component: 'Input',
    fieldName: 'bankId',
    label: '机构ID',
    componentProps: {
      placeholder: '请输入机构ID',
    },
  },
  {
    component: 'Input',
    fieldName: 'dataDate',
    label: '数据日期',
    componentProps: {
      placeholder: '如: 2026-04-07',
    },
  },
  {
    component: 'Input',
    fieldName: 'requestDesc',
    label: '请求描述',
    componentProps: {
      placeholder: '请输入请求描述',
    },
  },
];

/**
 * 表格列配置
 */
export const columns: VxeGridProps['columns'] = [
  {
    field: 'id',
    title: 'ID',
    width: 80,
    fixed: 'left',
  },
  {
    field: 'moduleCode',
    title: '模块编码',
    minWidth: 120,
    showOverflow: true,
  },
  {
    field: 'requestServer',
    title: '服务提供方',
    minWidth: 120,
    showOverflow: true,
  },
  {
    field: 'requestType',
    title: '接口编码',
    minWidth: 140,
    showOverflow: true,
  },
  {
    field: 'requestAddr',
    title: '请求地址',
    minWidth: 200,
    showOverflow: true,
  },
  {
    field: 'taxpayerNo',
    title: '纳税人识别号',
    minWidth: 180,
    showOverflow: true,
  },
  {
    field: 'requestStatus',
    title: '请求状态',
    minWidth: 100,
    slots: {
      default: ({ row }) => {
        const status = row.requestStatus;
        if (status === '200') return h(Tag, { color: 'success' }, () => '成功');
        if (status === '500') return h(Tag, { color: 'error' }, () => '失败');
        if (status === '503')
          return h(Tag, { color: 'warning' }, () => '不可用');
        return h(Tag, {}, () => status ?? '-');
      },
    },
  },
  {
    field: 'requestCostMs',
    title: '耗时(ms)',
    minWidth: 100,
    align: 'right',
    sortable: true,
  },
  {
    field: 'requestDesc',
    title: '请求描述',
    minWidth: 160,
    showOverflow: true,
  },
  {
    field: 'requestTime',
    title: '请求时间',
    minWidth: 170,
    sortable: true,
  },
  {
    field: 'responseTime',
    title: '响应时间',
    minWidth: 170,
  },
  {
    field: 'bankId',
    title: '机构ID',
    minWidth: 100,
  },
  {
    field: 'dataDate',
    title: '数据日期',
    minWidth: 110,
  },
  {
    field: 'localIp',
    title: '本机IP',
    minWidth: 140,
    showOverflow: true,
  },
  {
    field: 'createTime',
    title: '创建时间',
    minWidth: 170,
    sortable: true,
  },
  {
    type: 'seq',
    title: '操作',
    width: 80,
    fixed: 'right',
    slots: { default: 'action' },
  },
];
