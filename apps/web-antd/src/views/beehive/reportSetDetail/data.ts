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
    fieldName: 'reportSetNo',
    label: '报文集编号',
    componentProps: {
      placeholder: '请输入报文集编号',
    },
  },
  {
    component: 'Input',
    fieldName: 'reportNo',
    label: '报表编号',
    componentProps: {
      placeholder: '请输入报表编号',
    },
  },
  {
    component: 'Input',
    fieldName: 'reportName',
    label: '报表名称',
    componentProps: {
      placeholder: '请输入报表名称',
    },
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('beehive_report_freqence'),
      placeholder: '请选择频度',
    },
    fieldName: 'reportFreqence',
    label: '频度',
  },
];

/**
 * 表格列配置
 */
export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60 },
  {
    field: 'reportSetNo',
    title: '报文集编号',
    minWidth: 140,
    showOverflow: true,
  },
  {
    field: 'reportNo',
    title: '报表编号',
    minWidth: 140,
    showOverflow: true,
  },
  {
    field: 'reportName',
    title: '报表名称',
    minWidth: 180,
    showOverflow: true,
  },
  {
    field: 'reportFreqence',
    title: '频度',
    minWidth: 100,
    slots: {
      default: ({ row }) => {
        return renderDict(row.reportFreqence, 'beehive_report_freqence');
      },
    },
  },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    resizable: false,
    width: 100,
  },
];
