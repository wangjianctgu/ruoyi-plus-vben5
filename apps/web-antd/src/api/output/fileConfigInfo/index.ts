import type { OutputFileConfigInfo, OutputFileConfigInfoQuery } from './model';
import type { ID, IDS } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  outputFileConfigInfoList = '/output/fileConfigInfo/list',
  outputFileConfigInfoExport = '/output/fileConfigInfo/export',
  root = '/output/fileConfigInfo',
}

/**
 * 获取文件配置管理列表
 * @param params 参数
 * @returns OutputFileConfigInfo[]
 */
export function outputFileConfigInfoList(params?: OutputFileConfigInfoQuery) {
  return requestClient.get<OutputFileConfigInfo[]>(Api.outputFileConfigInfoList, { params });
}

/**
 * 导出文件配置管理
 * @param data 请求参数
 * @returns blob
 */
export function outputFileConfigInfoExport(data: Partial<OutputFileConfigInfo>) {
  return commonExport(Api.outputFileConfigInfoExport, data);
}

/**
 * 查询文件配置管理
 * @param fileConfigId 主键
 * @returns 文件配置管理
 */
export function outputFileConfigInfoDetail(fileConfigId: ID) {
  return requestClient.get<OutputFileConfigInfo>(`${Api.root}/${fileConfigId}`);
}

/**
 * 文件配置管理新增
 * @param data 参数
 * @returns void
 */
export function outputFileConfigInfoAdd(data: Partial<OutputFileConfigInfo>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 文件配置管理更新
 * @param data 参数
 * @returns void
 */
export function outputFileConfigInfoUpdate(data: Partial<OutputFileConfigInfo>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 文件配置管理删除
 * @param fileConfigIds 主键数组
 * @returns void
 */
export function outputFileConfigInfoRemove(fileConfigIds: number[]) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${fileConfigIds}`);
}