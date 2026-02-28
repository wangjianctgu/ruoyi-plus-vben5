import type { ReportUser } from './model';

import { requestClient } from '#/api/request';

enum Api {
  export = '/beehive/reportUsers/export',
  list = '/beehive/reportUsers/list',
  root = '/beehive/reportUsers',
}

/**
 * 查询填报人管理列表
 * @param params
 */
export function listReportUser(params?: ReportUser.QueryParams) {
  return requestClient.get<ReportUser.UserRecord[]>(Api.list, { params });
}

/**
 * 获取填报人管理详细信息
 * @param bruId
 */
export function getReportUser(bruId: number | string) {
  return requestClient.get<ReportUser.UserRecord>(`${Api.root}/${bruId}`);
}

/**
 * 新增填报人管理
 * @param data
 */
export function addReportUser(data: Partial<ReportUser.UserRecord>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 新增填报人管理（静默模式，批量操作时使用）
 * @param data
 */
export function addReportUserSilent(data: Partial<ReportUser.UserRecord>) {
  return requestClient.post<void>(Api.root, data);
}

/**
 * 修改填报人管理
 * @param data
 */
export function updateReportUser(data: Partial<ReportUser.UserRecord>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 删除填报人管理
 * @param bruIds
 */
export function delReportUser(bruIds: string | string[]) {
  const ids = Array.isArray(bruIds) ? bruIds.join(',') : bruIds;
  return requestClient.deleteWithMsg<void>(`${Api.root}/${ids}`);
}

/**
 * 导出填报人管理
 * @param params
 */
export function exportReportUser(params?: ReportUser.QueryParams) {
  return requestClient.post('/beehive/reportUsers/export', params, {
    responseType: 'blob',
  });
}
