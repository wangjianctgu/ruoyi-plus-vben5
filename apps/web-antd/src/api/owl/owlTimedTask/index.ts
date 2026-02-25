import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  export = '/owl/owlTimedTask/export',
  info = '/owl/owlTimedTask',
  list = '/owl/owlTimedTask/list',
  manualLaunchCheck = '/owl/owlTimedTask/manualLaunchCheck',
  root = '/owl/owlTimedTask',
  updateAutoRegFlag = '/owl/owlTimedTask/updateAutoRegFlag',
}

export interface OwlTimedTask {
  taskId?: string;
  taskName?: string;
  runFreq?: string;
  dayOffset?: number;
  timeOffset?: string;
  autoRegFlag?: string;
  calendarId?: string;
  calendarFlag?: string;
  serverNode?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

/**
 * 查询定时任务管理分页列表
 * @param params 搜索条件
 * @returns 分页列表
 */
export function owlTimedTaskList(params?: PageQuery) {
  return requestClient.get<PageResult<OwlTimedTask>>(Api.list, { params });
}

/**
 * 查询定时任务信息
 * @param taskId 任务id
 * @returns 任务信息
 */
export function owlTimedTaskInfo(taskId: ID) {
  return requestClient.get<OwlTimedTask>(`${Api.info}/${taskId}`);
}

/**
 * 定时任务新增
 * @param data 参数
 * @returns void
 */
export function addOwlTimedTask(data: Partial<OwlTimedTask>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 定时任务更新
 * @param data 参数
 * @returns void
 */
export function updateOwlTimedTask(data: Partial<OwlTimedTask>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 是否启动自动运行
 * @param data 参数
 * @returns void
 */
export function updateAutoRegFlag(data: {
  autoRegFlag: string;
  runFreq: string;
  taskId: string;
  taskName: string;
}) {
  return requestClient.putWithMsg<void>(Api.updateAutoRegFlag, data);
}

/**
 * 定时任务删除
 * @param taskIds ids
 * @returns void
 */
export function delOwlTimedTask(taskIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${taskIds}`);
}

/**
 * 手动启动检查
 * @param data 参数
 * @returns void
 */
export function manualLaunchCheck(data: {
  dataDate?: string;
  workIds: string[];
}) {
  return requestClient.postWithMsg<void>(Api.manualLaunchCheck, data);
}

/**
 * 导出定时任务管理
 * @param params 查询参数
 * @returns Blob
 */
export function exportOwlTimedTask(params?: PageQuery) {
  return requestClient.get<Blob>(Api.export, {
    params,
    responseType: 'blob',
  });
}
