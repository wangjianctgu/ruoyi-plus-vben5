import type { ID, IDS } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  root = '/owl/owlTimedTask',
  list = '/owl/owlTimedTask/list',
  listAll = '/owl/owlTimedTask/listAll',
}

/**
 * 查询定时任务列表
 * @param params 查询参数
 * @returns 定时任务列表
 */
export function timedTaskList(params?: {
  taskName?: string;
  runFreq?: string;
  autoRegFlag?: string;
  calendarId?: string;
  serverNode?: string;
  pageNum?: number;
  pageSize?: number;
}) {
  return requestClient.get(Api.list, { params });
}

/**
 * 查询所有定时任务列表（分页）
 * @param params 查询参数
 * @returns 所有定时任务列表
 */
export function listOwlTimedTaskAll(params?: {
  taskName?: string;
  runFreq?: string;
  autoRegFlag?: string;
  calendarId?: string;
  serverNode?: string;
  pageNum?: number;
  pageSize?: number;
}) {
  return requestClient.get(Api.list, { params });
}

/**
 * 查询定时任务详细信息
 * @param taskId 任务ID
 * @returns 定时任务详细信息
 */
export function timedTaskInfo(taskId: string) {
  return requestClient.get(`${Api.root}/${taskId}`);
}

/**
 * 新增定时任务
 * @param data 定时任务数据
 * @returns void
 */
export function timedTaskAdd(data: any) {
  return requestClient.postWithMsg(Api.root, data);
}

/**
 * 修改定时任务
 * @param data 定时任务数据
 * @returns void
 */
export function timedTaskUpdate(data: any) {
  return requestClient.putWithMsg(Api.root, data);
}

/**
 * 删除定时任务
 * @param taskIds 任务ID数组
 * @returns void
 */
export function timedTaskRemove(taskIds: IDS) {
  return requestClient.deleteWithMsg(`${Api.root}/${taskIds}`);
}

/**
 * 更新自动注册标志
 * @param data 定时任务数据
 * @returns void
 */
export function updateAutoRegFlag(data: any) {
  return requestClient.putWithMsg(`${Api.root}/autoRegFlag`, data);
}