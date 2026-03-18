import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { getPopupContainer } from '@vben/utils';

import { lpInstList } from '#/api/system/dept';
import { getDictOptions } from '#/utils/dict';
import { renderDict, renderDictTags } from '#/utils/render';

export const querySchema: FormSchemaGetter = () => [
  {
    component: 'ApiSelect',
    componentProps: {
      api: lpInstList,
      getPopupContainer,
      labelField: 'deptName',
      placeholder: '请选择法人机构',
      showSearch: true,
      valueField: 'deptNo',
      // 用于回显编号
      optionLabelProp: 'label',
    },
    fieldName: 'legalInstNo',
    label: '法人机构',
  },
  {
    component: 'Input',
    fieldName: 'reportSetNo',
    label: '报文集编号',
  },
  {
    component: 'Input',
    fieldName: 'reportSetName',
    label: '报文集名称',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('beehive_fitech_range_name'),
      placeholder: '请选择统计口径名称',
      showSearch: true,
    },
    fieldName: 'fitechRangeName',
    label: '统计口径名称',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('beehive_report_freqence'),
      placeholder: '请选择频度',
      showSearch: true,
    },
    fieldName: 'reportFreqence',
    label: '频度',
  },
];

export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60, fixed: 'left' },
  {
    field: 'legalInstNo',
    title: '法人机构名称[编号]',
    minWidth: 200,
    formatter: ({ row }) => {
      return `${row.legalInstName}[${row.legalInstNo}]`;
    },
  },
  {
    field: 'reportSetNo',
    title: '报文集编号',
    minWidth: 150,
  },
  {
    field: 'reportSetName',
    title: '报文集名称',
    minWidth: 180,
  },
  {
    field: 'fitechRangeName',
    title: '统计口径名称',
    minWidth: 150,
    slots: {
      default: ({ row }) =>
        renderDict(row.fitechRangeName, 'beehive_fitech_range_name'),
    },
  },
  {
    field: 'reportFreqence',
    title: '频度',
    align: 'center',
    minWidth: 150,
    slots: {
      default: ({ row }) => {
        const values = row.reportFreqence ? row.reportFreqence.split(',') : [];
        return (
          <div class="flex justify-center">
            {renderDictTags(
              values,
              getDictOptions('beehive_report_freqence'),
              false,
            )}
          </div>
        );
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
    width: 160,
  },
];

export const drawerSchema: FormSchemaGetter = () => [
  {
    component: 'ApiSelect',
    componentProps: {
      api: lpInstList,
      getPopupContainer,
      labelField: 'deptName',
      valueField: 'deptNo',
      placeholder: '请选择法人机构',
      showSearch: true,
      // 法人机构改变时需同步名称，这部分逻辑可以在组件内部或通过事件处理
    },
    fieldName: 'legalInstNo',
    label: '法人机构',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'reportSetNo',
    label: '报文集编号',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'reportSetName',
    label: '报文集名称',
    rules: 'required',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('beehive_fitech_range_name'),
      placeholder: '请选择统计口径名称',
      showSearch: true,
    },
    fieldName: 'fitechRangeName',
    label: '统计口径名称',
    rules: 'required',
  },
  {
    component: 'Select',
    componentProps: {
      getPopupContainer,
      options: getDictOptions('beehive_report_freqence'),
      placeholder: '请选择频度',
      showSearch: true,
      mode: 'multiple',
    },
    fieldName: 'reportFreqence',
    label: '频度',
    rules: 'required',
  },
  {
    component: 'Input',
    fieldName: 'remark',
    label: '备注',
  },
];
