import type { OwlConfig } from './model';

import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  configExport = '/owl/config/export',
  configList = '/owl/config/list',
  configRefreshCache = '/owl/config/refreshCache',
  root = '/owl/config',
}

/**
 * OWL参数分页列表
 * @param params 请求参数
 * @returns 列表
 */
export function configList(params?: PageQuery) {
  return requestClient.get<PageResult<OwlConfig>>(Api.configList, { params });
}

export function configInfo(configId: ID) {
  return requestClient.get<OwlConfig>(`${Api.root}/${configId}`);
}

/**
 * 导出
 * @param data 参数
 */
export function configExport(data: Partial<OwlConfig>) {
  return commonExport(Api.configExport, data);
}

/**
 * 刷新缓存
 * @returns void
 */
export function configRefreshCache() {
  return requestClient.deleteWithMsg<void>(Api.configRefreshCache);
}

/**
 * 更新OWL配置
 * @param data 参数
 */
export function configUpdate(data: Partial<OwlConfig>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 新增OWL配置
 * @param data 参数
 */
export function configAdd(data: Partial<OwlConfig>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 删除配置
 * @param configIds ids
 */
export function configRemove(configIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${configIds}`);
}