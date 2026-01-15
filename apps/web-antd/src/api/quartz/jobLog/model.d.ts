/**
 * 定时任务日志模型
 */
export interface JobLog {
  /** 日志ID */
  jobLogId: number;
  /** 任务名称 */
  jobName?: string;
  /** 任务组名 */
  jobGroup?: string;
  /** 调用目标字符串 */
  invokeTarget?: string;
  /** 日志信息 */
  jobMessage?: string;
  /** 执行状态（0正常 1失败） */
  status?: string;
  /** 异常信息 */
  exceptionInfo?: string;
  /** 创建时间 */
  createTime?: string;
}

/**
 * 定时任务日志查询参数
 */
export interface JobLogQuery extends JobLog {
  pageNum?: number;
  pageSize?: number;
  beginTime?: string;
  endTime?: string;
}

/**
 * 定时任务日志响应
 */
export interface JobLogResponse {
  rows: JobLog[];
  total: number;
}
