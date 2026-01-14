import type { Job, JobQuery } from './model';

import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  changeStatus = '/quartz/job/changeStatus',
  export = '/quartz/job/export',
  list = '/quartz/job/list',
  root = '/quartz/job',
  run = '/quartz/job/run',
}

/**
 * 查询定时任务列表
 * @param params 查询参数
 * @returns 任务列表
 */
export function jobList(params?: JobQuery & PageQuery) {
  return requestClient.get<PageResult<Job>>(Api.list, { params });
}

/**
 * 获取定时任务详细信息
 * @param jobId 任务ID
 * @returns 任务详情
 */
export function getJob(jobId: ID) {
  return requestClient.get<Job>(`${Api.root}/${jobId}`);
}

/**
 * 新增定时任务
 * @param data 任务数据
 * @returns void
 */
export function addJob(data: Partial<Job>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 修改定时任务
 * @param data 任务数据
 * @returns void
 */
export function updateJob(data: Partial<Job>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 删除定时任务
 * @param jobIds 任务ID数组
 * @returns void
 */
export function delJob(jobIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${jobIds}`);
}

/**
 * 任务状态修改
 * @param jobId 任务ID
 * @param status 状态
 * @returns void
 */
export function changeJobStatus(jobId: ID, status: string) {
  return requestClient.putWithMsg<void>(Api.changeStatus, { jobId, status });
}

/**
 * 立即执行任务
 * @param jobId 任务ID
 * @param jobGroup 任务组名
 * @returns void
 */
export function runJob(jobId: ID, jobGroup?: string) {
  return requestClient.putWithMsg<void>(Api.run, { jobId, jobGroup });
}

/**
 * 导出定时任务
 * @param data 查询参数
 * @returns blob
 */
export function jobExport(data: Partial<JobQuery>) {
  return commonExport(Api.export, data);
}
