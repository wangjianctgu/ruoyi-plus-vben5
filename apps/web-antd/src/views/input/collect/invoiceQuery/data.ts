import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { h } from 'vue';

import { DictEnum } from '@vben/constants';
import { getPopupContainer } from '@vben/utils';

import { Tag } from 'ant-design-vue';

import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';

/**
 * 查询表单配置
 */
export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'fpdm',
    label: '发票代码',
    componentProps: {
      placeholder: '请输入发票代码',
    },
  },
  {
    component: 'Input',
    fieldName: 'fphm',
    label: '发票号码',
    componentProps: {
      placeholder: '请输入发票号码',
    },
  },
  {
    component: 'Input',
    fieldName: 'xsfmc',
    label: '销方名称',
    componentProps: {
      placeholder: '请输入销方名称',
    },
  },
  {
    component: 'Select',
    fieldName: 'fplx',
    label: '发票类型',
    componentProps: {
      getPopupContainer,
      options: getDictOptions(DictEnum.INPUT_FPLX), // 对应老字典 PIMS_FPLX (暂定为INPUT_FPLX)
      placeholder: '请选择发票类型',
      allowClear: true,
    },
  },
  {
    component: 'Select',
    fieldName: 'fpzt',
    label: '发票状态',
    componentProps: {
      getPopupContainer,
      options: getDictOptions(DictEnum.INPUT_FPZT), // PIMS_FPZT
      placeholder: '请选择发票状态',
      allowClear: true,
    },
  },
  {
    component: 'Select',
    fieldName: 'fpztbz',
    label: '发票状态标识',
    componentProps: {
      getPopupContainer,
      options: [
        { label: '正数票', value: '0' },
        { label: '负数票', value: '1' },
      ],
      placeholder: '请选择发票标识（正数/负数）',
      allowClear: true,
    },
  },
  {
    component: 'Select',
    fieldName: 'gxzt',
    label: '勾选状态',
    componentProps: {
      getPopupContainer,
      options: getDictOptions(DictEnum.INPUT_GXZT), // PIMS_GXZT
      placeholder: '请选择勾选状态',
      allowClear: true,
    },
  },
  {
    component: 'Select',
    fieldName: 'rzzt',
    label: '入账状态',
    componentProps: {
      getPopupContainer,
      options: getDictOptions(DictEnum.INPUT_RZZT), // PIMS_RZZT
      placeholder: '请选择入账状态',
      allowClear: true,
    },
  },
  {
    component: 'RangePicker',
    fieldName: 'kprqRange',
    label: '开票日期',
    componentProps: {
      valueFormat: 'YYYY-MM-DD',
      placeholder: ['请选择开始日期', '请选择结束日期'],
      class: 'w-full',
    },
  },
  {
    component: 'Input',
    fieldName: 'skssq',
    label: '税款所属期',
    componentProps: {
      placeholder: '如: 202604',
    },
  },
];

export function buildQueryParams(formValues: Record<string, any>) {
  const params = { ...formValues } as Record<string, any>;

  if (Array.isArray(params.kprqRange) && params.kprqRange.length === 2) {
    params.kprqStart = params.kprqRange[0];
    params.kprqEnd = params.kprqRange[1];
  }

  delete params.kprqRange;

  return params;
}

/**
 * 表格列配置
 */
export const columns: VxeGridProps['columns'] = [
  {
    field: 'fpdm',
    title: '发票代码',
    minWidth: 120,
    showOverflow: true,
    fixed: 'left',
  },
  {
    field: 'fphm',
    title: '发票号码',
    minWidth: 120,
    showOverflow: true,
    fixed: 'left',
  },
  {
    field: 'fplx',
    title: '发票类型',
    minWidth: 120,
    slots: {
      default: ({ row }) => {
        return renderDict(row.fplx, DictEnum.INPUT_FPLX, {
          fallback: row.fplx,
        });
      },
    },
  },
  {
    field: 'fpztbz',
    title: '正负标识',
    minWidth: 90,
    slots: {
      default: ({ row }) => {
        if (row.fpztbz === '0') return h(Tag, { color: 'green' }, () => '正数');
        if (row.fpztbz === '1') return h(Tag, { color: 'red' }, () => '负数');
        return h(Tag, {}, () => row.fpztbz);
      },
    },
  },
  {
    field: 'billsource',
    title: '来源',
    minWidth: 80,
    slots: {
      default: ({ row }) => {
        if (row.billsource === '0') return '归集';
        if (row.billsource === '1') return '查验';
        if (row.billsource === '2') return '系统推送';
        return row.billsource;
      },
    },
  },
  {
    field: 'kprq',
    title: '开票日期',
    minWidth: 110,
  },
  {
    field: 'xsfmc',
    title: '销方名称',
    minWidth: 160,
    showOverflow: true,
  },
  {
    field: 'xsfnsrsbh',
    title: '销方税号',
    minWidth: 160,
    showOverflow: true,
  },
  {
    field: 'gmfmc',
    title: '购方名称',
    minWidth: 160,
    showOverflow: true,
  },
  {
    field: 'gmfnsrsbh',
    title: '购方税号',
    minWidth: 160,
    showOverflow: true,
  },
  {
    field: 'je',
    title: '金额',
    minWidth: 100,
    align: 'right',
  },
  {
    field: 'se',
    title: '税额',
    minWidth: 100,
    align: 'right',
  },
  {
    field: 'jshj',
    title: '价税合计',
    minWidth: 110,
    align: 'right',
  },
  {
    field: 'slv',
    title: '税率',
    minWidth: 80,
    align: 'right',
  },
  {
    field: 'fpzt',
    title: '发票状态',
    minWidth: 90,
    slots: {
      default: ({ row }) => {
        return renderDict(row.fpzt, DictEnum.INPUT_FPZT, {
          fallback: row.fpzt,
        });
      },
    },
  },
  {
    field: 'gxzt',
    title: '勾选状态',
    minWidth: 100,
    slots: {
      default: ({ row }) => {
        return renderDict(row.gxzt, DictEnum.INPUT_GXZT, {
          fallback: row.gxzt,
        });
      },
    },
  },
  {
    field: 'gxjg',
    title: '勾选结果',
    minWidth: 100,
  },
  {
    field: 'rzzt',
    title: '入账状态',
    minWidth: 100,
    slots: {
      default: ({ row }) => {
        return renderDict(row.rzzt, DictEnum.INPUT_RZZT, {
          fallback: row.rzzt,
        });
      },
    },
  },
  {
    field: 'rzsj',
    title: '入账时间',
    minWidth: 140,
  },
  {
    field: 'skssq',
    title: '所属期',
    minWidth: 100,
  },
  {
    field: 'bgrq',
    title: '变更日期',
    minWidth: 140,
  },
  {
    field: 'ycpzzt',
    title: '异常凭证状态',
    minWidth: 120,
    slots: {
      default: ({ row }) => {
        return renderDict(row.ycpzzt, DictEnum.INPUT_YCPZZT, {
          fallback: row.ycpzzt,
        });
      },
    },
  },
];
