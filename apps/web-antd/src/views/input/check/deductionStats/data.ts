import type { TableColumnsType } from 'ant-design-vue';

import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';
import type {
  InputDeductStatistics,
  InputDeductStatisticsDetail,
} from '#/api/input/checkDeductionStats/model';

import { getPopupContainer } from '@vben/utils';

import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';

export const STATISTICS_STATUS_DICT = 'input_tjzt';
export const PROCESS_CODE_DICT = 'input_dktjcode';

export const ACTION_APPLY = '1';
export const ACTION_CANCEL_APPLY = '2';
export const ACTION_CONFIRM = '3';
export const ACTION_CANCEL_CONFIRM = '4';

export function actionLabel(actionType: string) {
  switch (actionType) {
    case ACTION_APPLY: {
      return '申请抵扣统计';
    }
    case ACTION_CANCEL_APPLY: {
      return '撤销抵扣统计';
    }
    case ACTION_CANCEL_CONFIRM: {
      return '撤销确认抵扣统计';
    }
    case ACTION_CONFIRM: {
      return '申请确认抵扣统计';
    }
    default: {
      return '抵扣统计';
    }
  }
}

export function buildQueryParams(formValues: Record<string, any>) {
  return { ...formValues };
}

export function querySchema(): ReturnType<FormSchemaGetter> {
  return [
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
      fieldName: 'taxpayerName',
      label: '纳税人名称',
      componentProps: {
        placeholder: '请输入纳税人名称',
      },
    },
    {
      component: 'Input',
      fieldName: 'taxPeriod',
      label: '税款所属期',
      componentProps: {
        placeholder: '如：202604',
      },
    },
    {
      component: 'Select',
      fieldName: 'statisticsStatus',
      label: '统计状态',
      componentProps: {
        getPopupContainer,
        options: getDictOptions(STATISTICS_STATUS_DICT),
        placeholder: '请选择统计状态',
      },
    },
    {
      component: 'Select',
      fieldName: 'processCode',
      label: '处理结果',
      componentProps: {
        getPopupContainer,
        options: getDictOptions(PROCESS_CODE_DICT),
        placeholder: '请选择处理结果',
      },
    },
    {
      component: 'Input',
      fieldName: 'operateUser',
      label: '处理人',
      componentProps: {
        placeholder: '请输入处理人',
      },
    },
  ];
}

export const columns: VxeGridProps['columns'] = [
  { fixed: 'left', type: 'checkbox', width: 56 },
  {
    field: 'taxpayerNo',
    fixed: 'left',
    minWidth: 180,
    showOverflow: true,
    title: '纳税人识别号',
  },
  {
    field: 'taxpayerName',
    minWidth: 220,
    showOverflow: true,
    title: '纳税人名称',
  },
  {
    field: 'statisticsStatus',
    minWidth: 120,
    title: '统计状态',
    slots: {
      default: ({ row }: { row: InputDeductStatistics }) =>
        renderDict(row.statisticsStatus, STATISTICS_STATUS_DICT, {
          fallback: row.statisticsStatusLabel || row.statisticsStatus || '-',
        }),
    },
  },
  {
    field: 'taxPeriod',
    minWidth: 120,
    title: '税款所属期',
  },
  {
    field: 'processCode',
    minWidth: 180,
    showOverflow: true,
    title: '处理结果',
    slots: {
      default: ({ row }: { row: InputDeductStatistics }) =>
        renderDict(row.processCode, PROCESS_CODE_DICT, {
          fallback: row.processCodeLabel || row.processCode || '-',
        }),
    },
  },
  {
    field: 'statisticsTime',
    minWidth: 160,
    showOverflow: true,
    title: '统计时间',
  },
  {
    field: 'operateUser',
    minWidth: 120,
    showOverflow: true,
    title: '处理人',
  },
  {
    field: 'operateTime',
    minWidth: 160,
    showOverflow: true,
    title: '处理时间',
  },
  {
    field: 'createTime',
    minWidth: 160,
    formatter: 'formatDate',
    title: '创建时间',
  },
  {
    field: 'updateTime',
    minWidth: 160,
    formatter: 'formatDate',
    title: '更新时间',
  },
  {
    field: 'remark',
    minWidth: 180,
    showOverflow: true,
    title: '备注',
  },
];

export const invoiceDetailColumns: TableColumnsType<InputDeductStatisticsDetail> =
  [
    {
      dataIndex: 'nsrsbh',
      key: 'nsrsbh',
      title: '纳税人识别号',
      width: 180,
    },
    {
      dataIndex: 'fplx',
      key: 'fplx',
      title: '发票类型',
      width: 180,
    },
    {
      dataIndex: 'gxzt',
      key: 'gxzt',
      title: '勾选状态',
      width: 140,
    },
    {
      align: 'right',
      dataIndex: 'count',
      key: 'count',
      title: '总条数',
      width: 100,
    },
    {
      align: 'right',
      dataIndex: 'hjje',
      key: 'hjje',
      title: '合计金额',
      width: 140,
    },
    {
      align: 'right',
      dataIndex: 'hjse',
      key: 'hjse',
      title: '合计税额',
      width: 140,
    },
  ];

export const withholdDetailColumns: TableColumnsType<InputDeductStatisticsDetail> =
  [
    {
      dataIndex: 'nsrsbh',
      key: 'nsrsbh',
      title: '扣缴义务人识别号',
      width: 180,
    },
    {
      dataIndex: 'gxzt',
      key: 'gxzt',
      title: '勾选状态',
      width: 140,
    },
    {
      align: 'right',
      dataIndex: 'count',
      key: 'count',
      title: '总条数',
      width: 100,
    },
    {
      align: 'right',
      dataIndex: 'hjje',
      key: 'hjje',
      title: '计税金额',
      width: 140,
    },
    {
      align: 'right',
      dataIndex: 'hjse',
      key: 'hjse',
      title: '实缴金额',
      width: 140,
    },
  ];

export const customsDetailColumns: TableColumnsType<InputDeductStatisticsDetail> =
  [
    {
      dataIndex: 'nsrsbh',
      key: 'nsrsbh',
      title: '缴款单位人纳税人识别号',
      width: 200,
    },
    {
      dataIndex: 'gxzt',
      key: 'gxzt',
      title: '勾选状态',
      width: 140,
    },
    {
      align: 'right',
      dataIndex: 'count',
      key: 'count',
      title: '总条数',
      width: 100,
    },
    {
      align: 'right',
      dataIndex: 'hjje',
      key: 'hjje',
      title: '税款金额',
      width: 140,
    },
  ];
