import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { requestClient } from '#/api/request';
import type { Files, FilesPageParams } from './model';

enum Api {
  export = '/owl/files/export',
  info = '/owl/files',
  list = '/owl/files/list',
  root = '/owl/files',
  upload = '/owl/files/upload',
  download = '/owl/files/download',
}

/**
 * 查询文件列表
 * @param params 搜索条件
 * @returns 分页列表
 */
export function listFiles(params?: FilesPageParams) {
  return requestClient.get<PageResult<Files>>(Api.list, { params });
}

/**
 * 查询文件信息
 * @param ofId 文件ID
 * @returns 文件信息
 */
export function getFiles(ofId: ID) {
  return requestClient.get<Files>(`${Api.info}/${ofId}`);
}

/**
 * 文件新增
 * @param data 参数
 * @returns void
 */
export function addFiles(data: Partial<Files>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 文件更新
 * @param data 参数
 * @returns void
 */
export function updateFiles(data: Partial<Files>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 文件删除
 * @param ofIds ids
 * @returns void
 */
export function delFiles(ofIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${ofIds}`);
}

/**
 * 上传文件
 * @param file 文件
 * @param data 补充数据
 * @returns 文件信息
 */
export function uploadFile(file: File, data: Record<string, any>) {
  const formData = new FormData();
  formData.append('file', file);
  Object.keys(data).forEach((key) => {
    formData.append(key, data[key]);
  });

  return requestClient.post<Files>(Api.upload, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
}

/**
 * 下载文件
 * @param ofId 文件ID
 * @returns Blob
 */
export function downloadFile(ofId: ID) {
  return requestClient.get<Blob>(`${Api.download}/${ofId}`, {
    responseType: 'blob',
  });
}

/**
 * 导出文件管理
 * @param params 查询参数
 * @returns Blob
 */
export function exportFiles(params?: FilesPageParams) {
  return requestClient.get<Blob>(Api.export, {
    params,
    responseType: 'blob',
  });
}