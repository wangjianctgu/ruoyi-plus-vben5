import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  export = '/owl/job/export',
  info = '/owl/job',
  list = '/owl/job/list',
  manualLaunchCheck = '/owl/job/manualLaunchCheck',
  root = '/owl/job',
  updateAutoRegFlag = '/owl/job/autoRegFlag',
}

export interface Job {
  jobId?: string;
  jobName?: string;
  runFreq?: string;
  dayOffset?: number;
  timeOffset?: string;
  autoRegFlag?: string;
  calendarId?: string;
  calendarFlag?: string;
  serverNode?: string;
  qrtzId?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

/**
 * 查询定时流程分页列表
 * @param params 搜索条件
 * @returns 分页列表
 */
export function jobList(params?: PageQuery) {
  return requestClient.get<PageResult<Job>>(Api.list, { params });
}

/**
 * 查询定时流程信息
 * @param jobId 流程id
 * @returns 流程信息
 */
export function jobInfo(jobId: ID) {
  return requestClient.get<Job>(`${Api.info}/${jobId}`);
}

/**
 * 定时流程新增
 * @param data 参数
 * @returns void
 */
export function addJob(data: Partial<Job>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 定时流程更新
 * @param data 参数
 * @returns void
 */
export function updateJob(data: Partial<Job>) {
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
  jobId: string;
  jobName: string;
}) {
  return requestClient.putWithMsg<void>(Api.updateAutoRegFlag, data);
}

/**
 * 定时流程删除
 * @param jobIds ids
 * @returns void
 */
export function delJob(jobIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${jobIds}`);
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
 * 导出定时流程管理
 * @param params 查询参数
 * @returns Blob
 */
export function exportJob(params?: PageQuery) {
  return requestClient.get<Blob>(Api.export, {
    params,
    responseType: 'blob',
  });
}