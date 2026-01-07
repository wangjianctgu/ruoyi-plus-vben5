import type { FitechRange } from './model';

import { requestClient } from '#/api/request';

enum Api {
  list = '/beehive/fitechRange/list',
  listAll = '/beehive/fitechRange/listAll',
  export = '/beehive/fitechRange/export',
  root = '/beehive/fitechRange',
}

/**
 * 查询口径信息配置列表
 * @param params
 */
export function listFitechRange(params?: FitechRange.QueryParams) {
  return requestClient.get<FitechRange.RangeRecord[]>(Api.list, { params });
}

/**
 * 查询所有口径信息配置列表
 * @param params
 */
export function listAllFitechRange(params?: FitechRange.QueryParams) {
  return requestClient.get<FitechRange.RangeRecord[]>(Api.listAll, { params });
}

/**
 * 获取口径信息配置详细信息
 * @param bfrId
 */
export function getFitechRange(bfrId: number | string) {
  return requestClient.get<FitechRange.RangeRecord>(`${Api.root}/${bfrId}`);
}

/**
 * 新增口径信息配置
 * @param data
 */
export function addFitechRange(data: FitechRange.RangeRecord) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 修改口径信息配置
 * @param data
 */
export function updateFitechRange(data: FitechRange.RangeRecord) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 删除口径信息配置
 * @param bfrIds
 */
export function delFitechRange(bfrIds: string | string[]) {
  const ids = Array.isArray(bfrIds) ? bfrIds.join(',') : bfrIds;
  return requestClient.deleteWithMsg<void>(`${Api.root}/${ids}`);
}

/**
 * 导出口径信息配置
 * @param params
 */
export function exportFitechRange(params?: FitechRange.QueryParams) {
  return requestClient.post('/beehive/fitechRange/export', params, {
    responseType: 'blob',
  });
}
