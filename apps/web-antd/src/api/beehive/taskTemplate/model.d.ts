export interface TaskTemplate {
  /** 子系统ID */
  ssId: string;
  /** 任务模板ID */
  taskTemplateId: string;
  /** 任务名称 */
  taskTemplateName: string;
  /** 任务频度 */
  taskFrequence: string;
  /** 任务批次 */
  taskBatch?: string;
  /** 系统截止时间 */
  systemDeadline: string;
  /** 系统报送截止时间，通常与 innerDeadline 相同 */
  systemAudDeadline?: string;
  /** 对内截止时间 */
  innerDeadline: string;
  /** 截止时间天数 (UI辅助字段) */
  systemDeadlineDays?: number;
  /** 对内截止时间天数 (UI辅助字段) */
  innerDeadlineDays?: number;
  /** 启动方式 */
  startMode: string;
  /** 偏移天数 */
  offsetDays: number;
  /** 下发时间 */
  startTime: string;
  /** 汇总关系 */
  summaryTypeId: string;
  /** 说明与备注 */
  taskDesc?: string;
  /** 填报说明文件链接 */
  fileDescRef?: string;
  /** 是否准备 (后端拼写为 needReday) */
  needReday: string;
  /** 旧项目兼容字段 */
  needReady?: string;
  /** 是否需要同级复核 */
  needReview?: string;
  /** 是否本级审核 */
  needAuditSelf: string;
  /** 是否需要复核 */
  needFourEyes: string;
  /** 是否上级审核 */
  needAuditSup: string;
  /** 自动下发方式 */
  auditSupMode?: string;
  /** 自动跑批 */
  initAuto: string;
  /** 批处理操作 */
  initOpers?: string | string[];
  /** 提交检查 */
  needSubmitCheck?: string;
  /** 汇总类型 */
  bankBySumType?: string;
  /** 工作日ID */
  workDayId?: string;
  /** 任务说明人 */
  consultant?: string;
  /** ETL标识 */
  etlJobId?: string;
  /** 备注 */
  remark?: string;
  /** 兼容字段 */
  manualSelectOrgs?: string;
  [key: string]: any;
}

export interface TaskTemplateQuery {
  pageNum?: number;
  pageSize?: number;
  ssId?: string;
  taskTemplateId?: string;
  taskTemplateName?: string;
  taskFrequence?: string;
}

export interface CheckReport {
  REPORT_ID: string;
  REPORT_NAME: string;
  REPORT_FREQENCE: string;
  REPORT_BATCH: string;
  [key: string]: any;
}
