import { requestClient } from '#/api/request';
import type { JobRun, JobTask } from './model';

enum Api {
  jobRun = '/owl/job/jobRun',
  queryTaskList = '/owl/job/queryTaskList',
}

/**
 * 流程补跑
 * @param data 参数
 * @returns void
 */
export function jobRun(data: JobRun) {
  return requestClient.postWithMsg<void>(Api.jobRun, data);
}

/**
 * 查询任务列表
 * @param jobId 流程ID
 * @returns 任务列表
 */
export function queryTaskList(jobId: string) {
  return requestClient.get<JobTask[]>(`${Api.queryTaskList}/${jobId}`);
}