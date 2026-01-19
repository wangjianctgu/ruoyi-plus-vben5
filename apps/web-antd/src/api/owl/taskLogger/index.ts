import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  info = '/owl/OwlTaskLogger',
  list = '/owl/OwlTaskLogger/list',
  root = '/owl/OwlTaskLogger',
}

export interface TaskLogger {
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
}

/**
 * 查询任务日志管理分页列表
 * @param params 搜索条件
 * @returns 分页列表
 */
export function listTaskLogger(params?: PageQuery) {
  return requestClient.get<PageResult<TaskLogger>>(Api.list, { params });
}

/**
 * 查询任务日志信息
 * @param jobId 日志id
 * @returns 日志信息
 */
export function getTaskLogger(jobId: ID) {
  return requestClient.get<TaskLogger>(`${Api.info}/${jobId}`);
}

/**
 * 任务日志删除
 * @param taskIds ids
 * @returns void
 */
export function delTaskLogger(taskIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${taskIds}`);
}
