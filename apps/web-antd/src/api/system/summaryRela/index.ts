import type { DeptTreeNode, SummaryRela, SummaryRelaQuery } from './model';

import { requestClient } from '#/api/request';

enum Api {
  Base = '/system/summaryRela',
  BatchDelete = '/system/summaryRela/batch',
  DeptTree = '/system/summaryRela/deptTree',
  Export = '/system/summaryRela/export',
  List = '/system/summaryRela/list',
  ListByTypeId = '/system/summaryRela/listBySummaryTypeId',
}

/**
 * 查询汇总关系列表
 */
export function summaryRelaList(params: SummaryRelaQuery) {
  return requestClient.get<{ rows: SummaryRela[]; total: number }>(Api.List, {
    params,
  });
}

/**
 * 根据汇总类型编码查询汇总关系列表
 */
export function summaryRelaListByTypeId(summaryTypeId: string) {
  return requestClient.get<SummaryRela[]>(
    `${Api.ListByTypeId}/${summaryTypeId}`,
  );
}

/**
 * 查询汇总关系详细
 */
export function summaryRelaInfo(
  summaryTypeId: string,
  superiorInstId: string,
  subordinateInstId: string,
) {
  return requestClient.get<SummaryRela>(
    `${Api.Base}/${summaryTypeId}/${superiorInstId}/${subordinateInstId}`,
  );
}

/**
 * 新增汇总关系
 */
export function summaryRelaAdd(data: SummaryRela) {
  return requestClient.post(Api.Base, data);
}

/**
 * 修改汇总关系
 */
export function summaryRelaUpdate(data: SummaryRela) {
  return requestClient.put(Api.Base, data);
}

/**
 * 删除汇总关系（单个）
 */
export function summaryRelaRemove(
  summaryTypeId: string,
  superiorInstId: string,
  subordinateInstId: string,
) {
  return requestClient.delete(
    `${Api.Base}/${summaryTypeId}/${superiorInstId}/${subordinateInstId}`,
  );
}

/**
 * 批量删除汇总关系
 */
export function summaryRelaBatchRemove(ids: string[]) {
  return requestClient.delete(Api.BatchDelete, { params: { ids } });
}

/**
 * 导出汇总关系
 */
export function summaryRelaExport(params: SummaryRelaQuery) {
  return requestClient.post(Api.Export, null, { params, responseType: 'blob' });
}

/**
 * 获取机构部门树列表
 */
export function summaryRelaDeptTree() {
  return requestClient.get<DeptTreeNode[]>(Api.DeptTree);
}
