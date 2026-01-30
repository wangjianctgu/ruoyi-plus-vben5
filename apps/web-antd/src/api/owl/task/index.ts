import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  export = '/owl/task/export',
  info = '/owl/task',
  insertOrUpdate = '/owl/task/insertOrUpdate',
  list = '/owl/task/list',
  root = '/owl/task',
  taskRun = '/owl/task/taskRun',
  taskTest = '/owl/task/taskTest',
}

export interface Task {
  taskId?: string;
  taskName?: string;
  taskType?: string;
  checkFlagType?: string;
  ftpServerId?: string;
  localDir?: string;
  fileFlagName?: string;
  dbSourceId?: string;
  dbFlagSql?: string;
  fileName?: string;
  dbSql?: string;
  clearDataSql?: string;
  targetTable?: string;
  configInfo?: string;
  timeOut?: string;
  serverName?: string;
  retryTimes?: number;
  ssId?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

/**
 * 查询系统调度任务分页列表
 * @param params 搜索条件
 * @returns 分页列表
 */
export function taskList(params?: PageQuery) {
  return requestClient.get<PageResult<Task>>(Api.list, { params });
}

/**
 * 查询所有任务配置列表
 * @returns 任务配置列表
 */
export function listAllTask() {
  return requestClient.get<Task[]>('/owl/task/listAll');
}

/**
 * 查询任务信息
 * @param taskId 任务id
 * @returns 任务信息
 */
export function taskInfo(taskId: ID) {
  return requestClient.get<Task>(`${Api.info}/${taskId}`);
}

/**
 * 任务新增或修改
 * @param data 参数
 * @returns void
 */
export function insertOrUpdate(data: Partial<Task>) {
  return requestClient.postWithMsg<void>(Api.insertOrUpdate, data);
}

/**
 * 任务测试
 * @param data 参数
 * @returns void
 */
export function taskTest(data: Partial<Task>) {
  return requestClient.postWithMsg<void>(Api.taskTest, data);
}

/**
 * 任务补跑
 * @param data 参数
 * @returns void
 */
export function taskRun(data: {
  endDataDate: string;
  freq: string;
  startDataDate: string;
  workId: string;
}) {
  return requestClient.postWithMsg<void>(Api.taskRun, data);
}

/**
 * 任务删除
 * @param taskIds ids
 * @returns void
 */
export function taskRemove(taskIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${taskIds}`);
}

/**
 * 导出任务信息
 * @param data 查询参数
 * @returns blob
 */
export function taskExport(data: Partial<Task>) {
  return requestClient.post<Blob>(Api.export, data, {
    responseType: 'blob',
  });
}
