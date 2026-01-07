import type { ReportSet } from './model';

import { requestClient } from '#/api/request';

enum Api {
  export = '/beehive/reportSet/export',
  list = '/beehive/reportSet/list',
  root = '/beehive/reportSet',
}

/**
 * 查询报文集定义列表
 */
export function listReportSet(params?: ReportSet.ReportSetParams) {
  return requestClient.get<any>(Api.list, { params });
}

/**
 * 获取报文集定义详细信息
 * @param brsId 主键
 */
export function getReportSet(brsId: number | string) {
  return requestClient.get<ReportSet.ReportSetRecord>(`${Api.root}/${brsId}`);
}

/**
 * 新增报文集定义
 */
export function addReportSet(data: ReportSet.ReportSetRecord) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 修改报文集定义
 */
export function updateReportSet(data: ReportSet.ReportSetRecord) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 删除报文集定义
 * @param brsIds 主键串
 */
export function delReportSet(brsIds: (number | string)[] | number | string) {
  const ids = Array.isArray(brsIds) ? brsIds.join(',') : brsIds;
  return requestClient.deleteWithMsg<void>(`${Api.root}/${ids}`);
}

/**
 * 导出报文集定义列表
 */
export function exportReportSet(params?: ReportSet.ReportSetParams) {
  return requestClient.post(Api.export, params, { responseType: 'blob' });
}
