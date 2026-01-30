import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  export = '/owl/logger/export',
  info = '/owl/logger',
  list = '/owl/logger/list',
  root = '/owl/logger',
}

export interface Logger {
  jobId?: string;
  dataDate?: string;
  runStatus?: string;
  beginTime?: string;
  endTime?: string;
  heartTime?: string;
  taskId?: string;
  threadName?: string;
  serverName?: string;
  oprName?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

/**
 * 查询系统调度日志分页列表
 * @param params 搜索条件
 * @returns 分页列表
 */
export function listLogger(params?: PageQuery) {
  return requestClient.get<PageResult<Logger>>(Api.list, { params });
}

/**
 * 查询系统调度日志信息
 * @param jobId 日志id
 * @returns 日志信息
 */
export function getLogger(jobId: ID) {
  return requestClient.get<Logger>(`${Api.info}/${jobId}`);
}

/**
 * 系统调度日志删除
 * @param jobIds ids
 * @returns void
 */
export function delLogger(jobIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${jobIds}`);
}

/**
 * 导出系统调度日志
 * @param params 查询参数
 * @returns Blob
 */
export function exportLogger(params?: PageQuery) {
  return requestClient.get<Blob>(Api.export, {
    params,
    responseType: 'blob',
  });
}