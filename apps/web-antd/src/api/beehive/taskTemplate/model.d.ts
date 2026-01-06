export interface TaskTemplate {
  ssId: string;
  taskTemplateId: string;
  taskTemplateName: string;
  taskFrequence: string;
  systemDeadline?: string;
  innerDeadline?: string;
  systemDeadlineDays?: number;
  innerDeadlineDays?: number;
  startMode: string;
  offsetDays: number;
  startTime: string;
  summaryTypeId?: string;
  taskDesc?: string;
  needReady: string;
  needReview: string;
  needAuditSelf: string;
  needFourEyes: string;
  needAuditSup: string;
  manualSelectOrgs: string;
  initAuto: string;
  needSubmitCheck?: string;
  bankBySumType?: string;
  initOpers?: string[];
  workDayId?: string;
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
