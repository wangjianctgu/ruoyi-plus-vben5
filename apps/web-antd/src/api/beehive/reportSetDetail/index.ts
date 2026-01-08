import type { ReportSetDetail } from './model';

import { requestClient } from '#/api/request';

enum Api {
  export = '/beehive/reportSetDetail/export',
  list = '/beehive/reportSetDetail/list',
  root = '/beehive/reportSetDetail',
}

/**
 * 查询报文集明细列表
 * @param params
 */
export function listReportSetDetail(params?: ReportSetDetail.QueryParams) {
  return requestClient.get<ReportSetDetail.DetailRecord[]>(Api.list, {
    params,
  });
}

/**
 * 获取报文集明细详细信息
 * @param brsdId
 */
export function getReportSetDetail(brsdId: number | string) {
  return requestClient.get<ReportSetDetail.DetailRecord>(
    `${Api.root}/${brsdId}`,
  );
}

/**
 * 新增报文集明细
 * @param data
 */
export function addReportSetDetail(
  data: Partial<ReportSetDetail.DetailRecord>,
) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 修改报文集明细
 * @param data
 */
export function updateReportSetDetail(
  data: Partial<ReportSetDetail.DetailRecord>,
) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 删除报文集明细
 * @param brsdIds
 */
export function delReportSetDetail(brsdIds: string | string[]) {
  const ids = Array.isArray(brsdIds) ? brsdIds.join(',') : brsdIds;
  return requestClient.deleteWithMsg<void>(`${Api.root}/${ids}`);
}

/**
 * 导出报文集明细
 * @param params
 */
export function exportReportSetDetail(params?: ReportSetDetail.QueryParams) {
  return requestClient.post('/beehive/reportSetDetail/export', params, {
    responseType: 'blob',
  });
}
