export interface TaskLogger {
  jobId?: string;
  taskId?: string;
  dataDate?: string;
  runStatus?: string;
  beginTime?: string;
  endTime?: string;
  errorMsg?: string;
  serverName?: string;
  failTimes?: number;
  threadId?: string;
  errorStackInfo?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}
