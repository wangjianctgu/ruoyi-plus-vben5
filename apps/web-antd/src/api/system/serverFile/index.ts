import type { AxiosRequestConfig } from '@vben/request';

import type { ServerFile } from './model';

import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { ContentTypeEnum } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  root = '/system/serverFile',
  serverFileDownload = '/system/serverFile/download',
  serverFileInfo = '/system/serverFile/listByIds',
  serverFileList = '/system/serverFile/list',
  serverFileUpload = '/system/serverFile/upload',
}

/**
 * 文件list
 * @param params 参数
 * @returns 分页
 */
export function serverFileList(params?: PageQuery) {
  return requestClient.get<PageResult<ServerFile>>(Api.serverFileList, {
    params,
  });
}

/**
 * 查询文件信息 返回为数组
 * @param fileIds id数组
 * @returns 信息数组
 */
export function serverFileInfo(fileIds: ID | IDS) {
  return requestClient.get<ServerFile[]>(`${Api.serverFileInfo}/${fileIds}`);
}

/**
 * @deprecated 使用apps/web-antd/src/api/core/upload.ts uploadApi方法
 * @param file 文件
 * @returns void
 */
export function serverFileUpload(file: Blob | File) {
  const formData = new FormData();
  formData.append('file', file);
  return requestClient.postWithMsg(Api.serverFileUpload, formData, {
    headers: { 'Content-Type': ContentTypeEnum.FORM_DATA },
    timeout: 30 * 1000,
  });
}

/**
 * 下载文件  返回为二进制
 * @param serverFileId serverFileId
 * @param onDownloadProgress 下载进度(可选)
 * @returns blob
 */
export function serverFileDownload(
  serverFileId: ID,
  onDownloadProgress?: AxiosRequestConfig['onDownloadProgress'],
) {
  return requestClient.get<Blob>(`${Api.serverFileDownload}/${serverFileId}`, {
    responseType: 'blob',
    timeout: 30 * 1000,
    isTransformResponse: false,
    onDownloadProgress,
  });
}

/**
 * 在使用浏览器原生下载前检测是否登录
 * 这里的方案为请求一次接口 如果登录超时会走到response的401逻辑
 * 如果没有listByIds的权限 也不会弹出无权限提示
 * 仅仅是为了检测token是否有效使用
 *
 * @returns void
 */
export function checkLoginBeforeDownload() {
  return requestClient.get<ServerFile[]>(`${Api.serverFileInfo}/1`, {
    errorMessageMode: 'none',
  });
}

/**
 * 删除文件
 * @param serverFileIds id数组
 * @returns void
 */
export function serverFileRemove(serverFileIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${serverFileIds}`);
}
