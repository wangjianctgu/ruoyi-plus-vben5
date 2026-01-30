import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { requestClient } from '#/api/request';
import type { FilePath, FilePathPageParams } from './model';

enum Api {
  queryList = '/owl/filePath/queryList',
  export = '/owl/filePath/export',
  info = '/owl/filePath',
  list = '/owl/filePath/list',
  root = '/owl/filePath',
}

/**
 * 查询文件路径列表
 * @returns 文件路径列表
 */
export function queryListFilePath() {
  return requestClient.get<FilePath[]>(Api.queryList);
}

/**
 * 查询文件路径分页列表
 * @param params 搜索条件
 * @returns 分页列表
 */
export function listFilePath(params?: FilePathPageParams) {
  return requestClient.get<PageResult<FilePath>>(Api.list, { params });
}

/**
 * 查询文件路径信息
 * @param filePathId 文件路径ID
 * @returns 文件路径信息
 */
export function getFilePath(filePathId: ID) {
  return requestClient.get<FilePath>(`${Api.info}/${filePathId}`);
}

/**
 * 文件路径新增
 * @param data 参数
 * @returns void
 */
export function addFilePath(data: Partial<FilePath>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 文件路径更新
 * @param data 参数
 * @returns void
 */
export function updateFilePath(data: Partial<FilePath>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 文件路径删除
 * @param filePathIds ids
 * @returns void
 */
export function delFilePath(filePathIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${filePathIds}`);
}

/**
 * 导出文件路径管理
 * @param params 查询参数
 * @returns Blob
 */
export function exportFilePath(params?: FilePathPageParams) {
  return requestClient.get<Blob>(Api.export, {
    params,
    responseType: 'blob',
  });
}