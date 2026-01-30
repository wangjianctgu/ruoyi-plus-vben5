import type { PageQuery, PageResult } from '#/api/common';

export interface JobRun {
  workId?: string;
  freq?: string;
  startDataDate?: string;
  endDataDate?: string;
  taskId?: string;
}

export interface JobTask {
  taskId?: string;
  jobId?: string;
  taskName?: string;
  taskType?: string;
  taskOrder?: number;
}