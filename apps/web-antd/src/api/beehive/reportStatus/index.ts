import type {
  BatchCallbackParams,
  BatchReviewParams,
  ReportStatusListResponse,
  ReportStatusQueryParams,
} from './model';

import { requestClient } from '#/api/request';

/**
 * 查询报表状态列表
 */
export function listReportStatus(
  params: ReportStatusQueryParams,
): Promise<ReportStatusListResponse> {
  return requestClient.get<ReportStatusListResponse>(
    '/beehive/reportStatus/list',
    {
      params,
    },
  );
}

/**
 * 批量审核报表
 */
export function batchReviewReportStatus(
  data: BatchReviewParams,
): Promise<{ msg: string }> {
  return requestClient.post<{ msg: string }>(
    '/beehive/reportStatus/batch-review',
    data,
  );
}

/**
 * 批量本级审核报表
 */
export function batchReviewSameLevelReportStatus(
  data: BatchReviewParams,
): Promise<{ msg: string }> {
  return requestClient.post<{ msg: string }>(
    '/beehive/reportStatus/batch-review-same-level',
    data,
  );
}

/**
 * 批量上级审核报表
 */
export function batchReviewSuperiorReportStatus(
  data: BatchReviewParams,
): Promise<{ msg: string }> {
  return requestClient.post<{ msg: string }>(
    '/beehive/reportStatus/batch-review-superior',
    data,
  );
}

/**
 * 批量打回报表
 */
export function batchCallbackReportStatus(
  data: BatchCallbackParams,
): Promise<{ msg: string }> {
  return requestClient.post<{ msg: string }>(
    '/beehive/reportStatus/batch-review-callback',
    data,
  );
}

/**
 * 导出报表状态
 */
export function exportReportStatus(params: ReportStatusQueryParams) {
  return requestClient.get('/beehive/reportStatus/export', {
    params,
    responseType: 'blob',
  });
}
