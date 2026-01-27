export interface JobTask {
  taskId?: string;
  taskName?: string;
  taskType?: string;
  checkFlagType?: string;
  taskOrder?: number;
  runnableFlag?: string;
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
  taskSubList?: JobTask[];
}