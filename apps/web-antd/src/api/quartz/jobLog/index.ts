import type { JobLog, JobLogQuery } from './model';

import type { IDS, PageQuery, PageResult } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  clean = '/quartz/jobLog/clean',
  export = '/quartz/jobLog/export',
  list = '/quartz/jobLog/list',
  root = '/quartz/jobLog',
}

/**
 * 查询定时任务日志列表
 * @param params 查询参数
 * @returns 日志列表
 */
export function jobLogList(params?: JobLogQuery & PageQuery) {
  return requestClient.get<PageResult<JobLog>>(Api.list, { params });
}

/**
 * 删除定时任务日志
 * @param jobLogIds 日志ID数组
 * @returns void
 */
export function delJobLog(jobLogIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${jobLogIds}`);
}

/**
 * 清空定时任务日志
 * @returns void
 */
export function cleanJobLog() {
  return requestClient.deleteWithMsg<void>(Api.clean);
}

/**
 * 导出定时任务日志
 * @param data 查询参数
 * @returns blob
 */
export function jobLogExport(data: Partial<JobLogQuery>) {
  return commonExport(Api.export, data);
}
