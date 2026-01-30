import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  export = '/owl/owlJobLogger/export',
  info = '/owl/owlJobLogger',
  list = '/owl/owlJobLogger/list',
  root = '/owl/owlJobLogger',
}

export interface JobLogger {
  jobId?: string;
  taskId?: string;
  dataDate?: string;
  runStatus?: string;
  beginTime?: string;
  endTime?: string;
  errorMsg?: string;
  serverName?: string;
  failTimes?: number;
  threadId?: string;
  errorStackInfo?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
  taskRunType?: string;
}

/**
 * 查询流程日志管理分页列表
 * @param params 搜索条件
 * @returns 分页列表
 */
export function listJobLogger(params?: PageQuery) {
  return requestClient.get<PageResult<JobLogger>>(Api.list, { params });
}

/**
 * 查询流程日志信息
 * @param jobId 日志id
 * @returns 日志信息
 */
export function getJobLogger(jobId: ID) {
  return requestClient.get<JobLogger>(`${Api.info}/${jobId}`);
}

/**
 * 流程日志删除
 * @param jobIds ids
 * @returns void
 */
export function delJobLogger(jobIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${jobIds}`);
}

/**
 * 导出流程日志管理
 * @param params 查询参数
 * @returns Blob
 */
export function exportJobLogger(params?: PageQuery) {
  return requestClient.get<Blob>(Api.export, {
    params,
    responseType: 'blob',
  });
}