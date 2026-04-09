import type { PageQuery } from '#/api/common';

export interface InputDeductStatistics {
  id: number;
  taxpayerNo?: string;
  taxpayerName?: string;
  statisticsStatus?: string;
  statisticsStatusLabel?: string;
  taxPeriod?: string;
  processCode?: string;
  processCodeLabel?: string;
  statisticsTime?: string;
  operateTime?: string;
  operateUser?: string;
  createTime?: string;
  updateTime?: string;
  remark?: string;
}

export interface InputDeductStatisticsQuery
  extends PageQuery, Partial<InputDeductStatistics> {}

export interface InputDeductStatisticsRecordBo {
  id: number;
}

export interface InputDeductStatisticsDetail {
  nsrsbh?: string;
  gxzt?: string;
  gxztDm?: string;
  fplx?: string;
  fplxDm?: string;
  hjje?: null | number | string;
  hjse?: null | number | string;
  count?: number | string;
}

export interface InputDeductStatisticsDetailSummary {
  fpList: InputDeductStatisticsDetail[];
  dkdjList: InputDeductStatisticsDetail[];
  hgjksList: InputDeductStatisticsDetail[];
}

export interface InputDeductStatisticsOperateResult {
  totalCount: number;
  successCount: number;
  failCount: number;
  sqbz: string;
}
