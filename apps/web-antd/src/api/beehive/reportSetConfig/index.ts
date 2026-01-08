import type { ReportSetConfig } from './model';

import { requestClient } from '#/api/request';

enum Api {
  batchAdd = '/beehive/reportSetConfig/batchAdd',
  export = '/beehive/reportSetConfig/export',
  list = '/beehive/reportSetConfig/list',
  listAll = '/beehive/reportSetConfig/listAll',
  root = '/beehive/reportSetConfig',
}

/**
 * 查询报文集配置列表
 * @param params
 */
export function listReportSetConfig(params?: ReportSetConfig.QueryParams) {
  return requestClient.get<ReportSetConfig.ConfigRecord[]>(Api.list, {
    params,
  });
}

/**
 * 查询所有报文集配置列表
 * @param params
 */
export function listAllReportSetConfig(params?: ReportSetConfig.QueryParams) {
  return requestClient.get<ReportSetConfig.ConfigRecord[]>(Api.listAll, {
    params,
  });
}

/**
 * 获取报文集配置详细信息
 * @param brscId
 */
export function getReportSetConfig(brscId: number | string) {
  return requestClient.get<ReportSetConfig.ConfigRecord>(
    `${Api.root}/${brscId}`,
  );
}

/**
 * 新增报文集配置
 * @param data
 */
export function addReportSetConfig(
  data: Partial<ReportSetConfig.ConfigRecord>,
) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 批量新增报文集配置
 * @param data
 * @param type
 */
export function batchAddReportSetConfig(
  data: Partial<ReportSetConfig.ConfigRecord>[],
  type: string,
) {
  return requestClient.postWithMsg<void>(`${Api.batchAdd}?type=${type}`, data);
}

/**
 * 修改报文集配置
 * @param data
 */
export function updateReportSetConfig(
  data: Partial<ReportSetConfig.ConfigRecord>,
) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 删除报文集配置
 * @param brscIds
 */
export function delReportSetConfig(brscIds: string | string[]) {
  const ids = Array.isArray(brscIds) ? brscIds.join(',') : brscIds;
  return requestClient.deleteWithMsg<void>(`${Api.root}/${ids}`);
}

/**
 * 导出报文集配置
 * @param params
 */
export function exportReportSetConfig(params?: ReportSetConfig.QueryParams) {
  return requestClient.post('/beehive/reportSetConfig/export', params, {
    responseType: 'blob',
  });
}
