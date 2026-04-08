import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { DictEnum } from '@vben/constants';
import { getPopupContainer } from '@vben/utils';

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
    component: 'DatePicker',
    fieldName: 'kprq',
    label: '开票日期',
    componentProps: {
      getPopupContainer,
      placeholder: '请选择开票日期',
      class: 'w-full',
    },
  },
  {
    component: 'Input',
    fieldName: 'xsfnsrsbh',
    label: '销售方纳税人识别号',
    componentProps: {
      placeholder: '请输入销售方纳税人识别号',
    },
  },
  {
    component: 'Input',
    fieldName: 'xsfmc',
    label: '销售方名称',
    componentProps: {
      placeholder: '请输入销售方名称',
    },
  },
  {
    component: 'Select',
    fieldName: 'fplx',
    label: '发票类型',
    componentProps: {
      getPopupContainer,
      options: getDictOptions(DictEnum.INPUT_FPLX),
      placeholder: '请选择发票类型',
      allowClear: true,
    },
  },
  {
    component: 'Select',
    fieldName: 'cyjg',
    label: '查验结果',
    componentProps: {
      getPopupContainer,
      options: getDictOptions(DictEnum.INPUT_CYJG),
      placeholder: '请选择查验结果',
      allowClear: true,
    },
  },
];

/**
 * 表格列配置
 */
export const columns: VxeGridProps['columns'] = [
  {
    type: 'checkbox',
    width: 50,
    fixed: 'left',
  },
  {
    field: 'fpdm',
    title: '发票代码',
    minWidth: 140,
    showOverflow: true,
    fixed: 'left',
  },
  {
    field: 'fphm',
    title: '发票号码',
    minWidth: 120,
    showOverflow: true,
  },
  {
    field: 'kprq',
    title: '开票日期',
    minWidth: 110,
  },
  {
    field: 'xsfnsrsbh',
    title: '销售方纳税人识别号',
    minWidth: 180,
    showOverflow: true,
  },
  {
    field: 'xsfmc',
    title: '销售方名称',
    minWidth: 180,
    showOverflow: true,
  },
  {
    field: 'gmfnsrsbh',
    title: '购买方纳税人识别号',
    minWidth: 180,
    showOverflow: true,
  },
  {
    field: 'gmfmc',
    title: '购买方名称',
    minWidth: 180,
    showOverflow: true,
  },
  {
    field: 'je',
    title: '金额',
    minWidth: 110,
    align: 'right',
    formatter: ({ cellValue }) => {
      return cellValue ? Number(cellValue).toFixed(2) : '-';
    },
  },
  {
    field: 'se',
    title: '税额',
    minWidth: 110,
    align: 'right',
    formatter: ({ cellValue }) => {
      return cellValue ? Number(cellValue).toFixed(2) : '-';
    },
  },
  {
    field: 'jshj',
    title: '价税合计',
    minWidth: 110,
    align: 'right',
    formatter: ({ cellValue }) => {
      return cellValue ? Number(cellValue).toFixed(2) : '-';
    },
  },
  {
    field: 'fplx',
    title: '发票类型',
    minWidth: 100,
    slots: {
      default: ({ row }) => {
        return renderDict(row.fplx, DictEnum.INPUT_FPLX);
      },
    },
  },
  {
    field: 'cyjg',
    title: '查验结果',
    minWidth: 100,
    slots: {
      default: ({ row }) => {
        return renderDict(row.cyjg, DictEnum.INPUT_CYJG);
      },
    },
  },
  {
    field: 'createTime',
    title: '创建时间',
    minWidth: 170,
  },
];