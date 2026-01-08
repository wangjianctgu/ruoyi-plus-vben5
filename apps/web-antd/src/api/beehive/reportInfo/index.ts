import type { ReportInfo } from './model';

import { requestClient } from '#/api/request';

enum Api {
  export = '/beehive/reportInfo/export',
  list = '/beehive/reportInfo/list',
  root = '/beehive/reportInfo',
}

/**
 * 查询报文信息列表
 * @param params
 */
export function listReportInfo(params?: ReportInfo.QueryParams) {
  return requestClient.get<ReportInfo.InfoRecord[]>(Api.list, { params });
}

/**
 * 获取报文信息详细信息
 * @param reportId
 */
export function getReportInfo(reportId: string) {
  return requestClient.get<ReportInfo.InfoRecord>(`${Api.root}/${reportId}`);
}

/**
 * 新增报文信息
 * @param data
 */
export function addReportInfo(data: Partial<ReportInfo.InfoRecord>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 修改报文信息
 * @param data
 */
export function updateReportInfo(data: Partial<ReportInfo.InfoRecord>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 删除报文信息
 * @param reportIds
 */
export function delReportInfo(reportIds: string | string[]) {
  const ids = Array.isArray(reportIds) ? reportIds.join(',') : reportIds;
  return requestClient.deleteWithMsg<void>(`${Api.root}/${ids}`);
}

/**
 * 导出报文信息
 * @param params
 */
export function exportReportInfo(params?: ReportInfo.QueryParams) {
  return requestClient.post(Api.export, params, {
    responseType: 'blob',
  });
}
