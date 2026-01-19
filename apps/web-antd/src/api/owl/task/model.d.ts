export interface Task {
  taskId: string;
  taskName?: string;
  taskType?: string;
  checkFlagType?: string;
  ftpServerId?: string;
  localDir?: string;
  fileFlagName?: string;
  dbSourceId?: string;
  dbFlagSql?: string;
  fileName?: string;
  dbSql?: string;
  clearDataSql?: string;
  targetTable?: string;
  configInfo?: string;
  timeOut?: string;
  serverName?: string;
  retryTimes?: number;
  ssId?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}
