import type {
  InputDeductStatistics,
  InputDeductStatisticsDetailSummary,
  InputDeductStatisticsOperateResult,
  InputDeductStatisticsQuery,
  InputDeductStatisticsRecordBo,
} from './model';

import { requestClient } from '#/api/request';

enum Api {
  root = '/input/checkDeductionStats',
}

/**
 * 分页查询抵扣统计列表
 */
export function checkDeductionStatsList(params?: InputDeductStatisticsQuery) {
  return requestClient.get<InputDeductStatistics[]>(`${Api.root}/list`, {
    params,
  });
}

/**
 * 校验当前税款所属期
 */
export function checkDeductionStatsValidate(
  records: InputDeductStatisticsRecordBo[],
) {
  return requestClient.post<void>(`${Api.root}/dktjValidSkssq`, records);
}

/**
 * 查询抵扣统计汇总明细
 */
export function checkDeductionStatsDetail(
  records: InputDeductStatisticsRecordBo[],
) {
  return requestClient.post<InputDeductStatisticsDetailSummary>(
    `${Api.root}/dktjMx`,
    records,
  );
}

/**
 * 申请/撤销/确认抵扣统计
 */
export function checkDeductionStatsOperate(
  sqbz: string,
  records: InputDeductStatisticsRecordBo[],
) {
  return requestClient.postWithMsg<InputDeductStatisticsOperateResult>(
    `${Api.root}/sqDktj`,
    records,
    {
      params: { sqbz },
    },
  );
}
