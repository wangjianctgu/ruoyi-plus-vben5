import type { InputBizConfig } from './model';

import type { ID, IDS, PageQuery } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  bizConfigExport = '/input/bizConfig/export',
  bizConfigList = '/input/bizConfig/list',
  root = '/input/bizConfig',
}

/**
 * 查询税局接入配置列表
 * @param params 查询参数
 * @returns InputBizConfig[]
 */
export function bizConfigList(params?: PageQuery) {
  return requestClient.get<InputBizConfig[]>(Api.bizConfigList, { params });
}

/**
 * 导出税局接入配置
 * @param data 请求参数
 * @returns blob
 */
export function bizConfigExport(data: Partial<InputBizConfig>) {
  return commonExport(Api.bizConfigExport, data);
}

/**
 * 查询税局接入配置详细信息
 * @param id 主键
 * @returns InputBizConfig
 */
export function bizConfigInfo(id: ID) {
  return requestClient.get<InputBizConfig>(`${Api.root}/${id}`);
}

/**
 * 新增税局接入配置
 * @param data 参数
 * @returns void
 */
export function bizConfigAdd(data: Partial<InputBizConfig>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 修改税局接入配置
 * @param data 参数
 * @returns void
 */
export function bizConfigUpdate(data: Partial<InputBizConfig>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 删除税局接入配置
 * @param ids 主键串
 * @returns void
 */
export function bizConfigRemove(ids: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${ids}`);
}
