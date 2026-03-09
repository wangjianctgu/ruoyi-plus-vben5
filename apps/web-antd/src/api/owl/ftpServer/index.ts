import type { ID, IDS, PageQuery, PageResult } from '#/api/common';
import type { FtpServer } from './model';

import { requestClient } from '#/api/request';

enum Api {
  export = '/owl/ftpServer/export',
  info = '/owl/ftpServer',
  list = '/owl/ftpServer/list',
  root = '/owl/ftpServer',
  test = '/owl/ftpServer/testFTPServer',
}

/**
 * 查询FTP服务器信息分页列表
 * @param params 搜索条件
 * @returns 分页列表
 */
export function ftpServerList(params?: PageQuery) {
  return requestClient.get<PageResult<FtpServer>>(Api.list, { params });
}

/**
 * 查询FTP服务器列表(别名方法)
 * @param params 搜索条件
 * @returns 分页列表
 */
export function queryListFtpServer(params?: PageQuery) {
  return ftpServerList(params);
}

/**
 * 查询FTP服务器信息
 * @param ftpServerId FTP编号
 * @returns FTP服务器信息
 */
export function ftpServerInfo(ftpServerId: ID) {
  return requestClient.get<FtpServer>(`${Api.info}/${ftpServerId}`);
}

/**
 * FTP服务器新增
 * @param data 参数
 * @returns void
 */
export function addFtpServer(data: Partial<FtpServer>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * FTP服务器更新
 * @param data 参数
 * @returns void
 */
export function updateFtpServer(data: Partial<FtpServer>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * FTP服务器删除
 * @param ftpServerIds ids
 * @returns void
 */
export function delFtpServer(ftpServerIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${ftpServerIds}`);
}

/**
 * 测试FTP连接
 * @param data 参数
 * @returns void
 */
export function testFtpServer(data: Partial<FtpServer>) {
  return requestClient.postWithMsg<void>(Api.test, data);
}

/**
 * 导出FTP服务器信息
 * @param params 查询参数
 * @returns Blob
 */
export function exportFtpServer(params?: PageQuery) {
  return requestClient.get<Blob>(Api.export, {
    params,
    responseType: 'blob',
  });
}
