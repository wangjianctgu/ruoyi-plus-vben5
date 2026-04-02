import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { h } from 'vue';

import { DictEnum } from '@vben/constants';
import { getPopupContainer } from '@vben/utils';

import { Tag } from 'ant-design-vue';

import { lpInstList } from '#/api/system/dept';
import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';

async function loadInstOptions() {
  const data = await lpInstList();
  const list = Array.isArray(data) ? data : (data as any)?.data || [];
  return list.map((item: any) => ({
    label: item.deptNo ? `${item.deptName}[${item.deptNo}]` : item.deptName,
    value: String(item.deptId),
  }));
}

let instOptionsCache: any[] | null = null;

export async function getInstOptions() {
  if (!instOptionsCache) {
    instOptionsCache = await loadInstOptions();
  }
  return instOptionsCache;
}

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
    component: 'Input',
    fieldName: 'gmfmc',
    label: '购方名称',
    componentProps: {
      placeholder: '请输入购方名称',
    },
  },
  {
    component: 'Input',
    fieldName: 'operateuser',
    label: '处理人',
    componentProps: {
      placeholder: '请输入处理人',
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
];

export const riskQuerySchema: FormSchemaGetter = () => [
  {
    component: 'ApiSelect',
    fieldName: 'instId',
    label: '机构',
    rules: 'required',
    componentProps: {
      api: getInstOptions,
      placeholder: '请选择机构（支持多选）',
      mode: 'multiple',
      showSearch: true,
      allowClear: true,
      getPopupContainer,
      filterOption: (input: string, option: any) =>
        String(option?.label || '')
          .toLowerCase()
          .includes(input.toLowerCase()),
    },
  },
  {
    component: 'Select',
    fieldName: 'billType',
    label: '发票类型',
    componentProps: {
      getPopupContainer,
      options: getDictOptions(DictEnum.INPUT_FPLX),
      placeholder: '请选择发票类型',
      allowClear: true,
    },
  },
  {
    component: 'DatePicker',
    fieldName: 'startDate',
    label: '开始日期',
    rules: 'required',
    componentProps: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD',
      placeholder: '请选择开始日期',
      class: 'w-full',
    },
  },
  {
    component: 'DatePicker',
    fieldName: 'endDate',
    label: '结束日期',
    rules: 'required',
    componentProps: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD',
      placeholder: '请选择结束日期',
      class: 'w-full',
    },
  },
];

export function buildBillQueryParams(formValues: Record<string, any>) {
  const params = { ...formValues } as Record<string, any>;

  if (Array.isArray(params.kprqRange) && params.kprqRange.length === 2) {
    params.kprqStart = params.kprqRange[0];
    params.kprqEnd = params.kprqRange[1];
  }

  delete params.kprqRange;

  return params;
}

export function buildRiskQueryParams(formValues: Record<string, any>) {
  const instIds: string[] = [];

  if (Array.isArray(formValues.instId)) {
    instIds.push(...formValues.instId);
  } else if (formValues.instId) {
    instIds.push(formValues.instId);
  }

  return {
    billType: formValues.billType || undefined,
    endDate: formValues.endDate || '',
    instId: instIds.join(','),
    startDate: formValues.startDate || '',
  };
}

function renderBillSource(value?: string) {
  if (value === '0') return '归集';
  if (value === '1') return '查验';
  if (value === '2') return '系统推送';
  return value || '-';
}

function renderPlainText(value?: string) {
  return value || '-';
}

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
    field: 'zzfphm',
    title: '纸票号码',
    minWidth: 120,
    showOverflow: true,
  },
  {
    field: 'billsource',
    title: '来源',
    minWidth: 90,
    slots: {
      default: ({ row }) => renderBillSource(row.billsource),
    },
  },
  {
    field: 'fplx',
    title: '发票类型',
    minWidth: 120,
    slots: {
      default: ({ row }) =>
        renderDict(row.fplx, DictEnum.INPUT_FPLX, {
          fallback: row.fplx,
        }),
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
    minWidth: 180,
    showOverflow: true,
  },
  {
    field: 'xsfnsrsbh',
    title: '销方税号',
    minWidth: 180,
    showOverflow: true,
  },
  {
    field: 'gmfmc',
    title: '购方名称',
    minWidth: 180,
    showOverflow: true,
  },
  {
    field: 'gmfnsrsbh',
    title: '购方税号',
    minWidth: 180,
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
    minWidth: 90,
    align: 'right',
  },
  {
    field: 'fpzt',
    title: '发票状态',
    minWidth: 100,
    slots: {
      default: ({ row }) =>
        renderDict(row.fpzt, DictEnum.INPUT_FPZT, {
          fallback: row.fpzt,
        }),
    },
  },
  {
    field: 'fpztbz',
    title: '正负标识',
    minWidth: 90,
    slots: {
      default: ({ row }) => {
        const value = String(row.fpztbz ?? '');
        if (value === '0') return h(Tag, { color: 'green' }, () => '正数');
        if (value === '1') return h(Tag, { color: 'red' }, () => '负数');
        return renderPlainText(row.fpztbz);
      },
    },
  },
  {
    field: 'gxzt',
    title: '勾选状态',
    minWidth: 100,
    slots: {
      default: ({ row }) =>
        renderDict(row.gxzt, DictEnum.INPUT_GXZT, {
          fallback: row.gxzt,
        }),
    },
  },
  {
    field: 'rzzt',
    title: '入账状态',
    minWidth: 100,
    slots: {
      default: ({ row }) =>
        renderDict(row.rzzt, DictEnum.INPUT_RZZT, {
          fallback: row.rzzt,
        }),
    },
  },
  {
    field: 'cyjg',
    title: '查验结果',
    minWidth: 120,
    showOverflow: true,
  },
  {
    field: 'skssq',
    title: '税款所属期',
    minWidth: 110,
  },
  {
    field: 'disWarnStatus',
    title: '警告状态',
    minWidth: 120,
    showOverflow: true,
    slots: {
      default: ({ row }) => renderPlainText(row.disWarnStatus),
    },
  },
  {
    field: 'disVerifyStatus',
    title: '验证状态',
    minWidth: 120,
    showOverflow: true,
    slots: {
      default: ({ row }) => renderPlainText(row.disVerifyStatus),
    },
  },
  {
    field: 'disStatusAlias',
    title: '状态别名',
    minWidth: 140,
    showOverflow: true,
    slots: {
      default: ({ row }) => renderPlainText(row.disStatusAlias),
    },
  },
  {
    field: 'disDataDate',
    title: '数据日期',
    minWidth: 120,
    showOverflow: true,
    slots: {
      default: ({ row }) => renderPlainText(row.disDataDate),
    },
  },
  {
    field: 'disBankId',
    title: '银行ID',
    minWidth: 120,
    showOverflow: true,
    slots: {
      default: ({ row }) => renderPlainText(row.disBankId),
    },
  },
  {
    field: 'operateuser',
    title: '处理人',
    minWidth: 100,
    showOverflow: true,
    slots: {
      default: ({ row }) => renderPlainText(row.operateuser),
    },
  },
  {
    field: 'operatetime',
    title: '处理时间',
    minWidth: 170,
    showOverflow: true,
    slots: {
      default: ({ row }) => renderPlainText(row.operatetime),
    },
  },
];
