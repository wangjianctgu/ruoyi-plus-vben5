import type { ID, PageQuery, PageResult } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  list = '/owl/job/jobOnlyRun',
}

export interface JobOnlyRun {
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
}

/**
 * 查询仅可运行定时流程分页列表
 * @param params 搜索条件
 * @returns 分页列表
 */
export function jobOnlyRun(params?: PageQuery) {
  return requestClient.get<PageResult<JobOnlyRun>>(Api.list, { params });
}