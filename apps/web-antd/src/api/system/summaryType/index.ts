import type { SubSystem, SummaryType, SummaryTypeQuery } from './model';

import { requestClient } from '#/api/request';

enum Api {
  Base = '/system/summaryType',
  Export = '/system/summaryType/export',
  List = '/system/summaryType/list',
  ListAll = '/system/summaryType/listAll',
  SubSystemList = '/system/subSystem/list',
}

/**
 * 查询汇总类型列表
 */
export function summaryTypeList(params: SummaryTypeQuery) {
  return requestClient.get<{ rows: SummaryType[]; total: number }>(Api.List, {
    params,
  });
}

/**
 * 查询所有汇总类型列表
 */
export function listAllSummaryType() {
  return requestClient.get<SummaryType[]>(Api.ListAll);
}

/**
 * 查询汇总类型详细
 */
export function summaryTypeInfo(summaryTypeId: string) {
  return requestClient.get<SummaryType>(`${Api.Base}/${summaryTypeId}`);
}

/**
 * 新增汇总类型
 */
export function summaryTypeAdd(data: SummaryType) {
  return requestClient.post(Api.Base, data);
}

/**
 * 修改汇总类型
 */
export function summaryTypeUpdate(data: SummaryType) {
  return requestClient.put(Api.Base, data);
}

/**
 * 删除汇总类型
 */
export function summaryTypeRemove(summaryTypeId: string) {
  return requestClient.delete(`${Api.Base}/${summaryTypeId}`);
}

/**
 * 导出汇总类型
 */
export function summaryTypeExport(params: SummaryTypeQuery) {
  return requestClient.post(Api.Export, null, { params, responseType: 'blob' });
}

/**
 * 获取子系统列表
 */
export function listSubSystem() {
  return requestClient.get<SubSystem[]>(Api.SubSystemList);
}
