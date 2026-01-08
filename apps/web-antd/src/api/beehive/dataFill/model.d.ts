export interface BeehiveReportStatus {
  brsId?: number | string;
  bankId: string;
  dataDate: string;
  reportId: string;
  ssId: string;
  taskTemplateId: string;
  inputStatus?: string;
  forceSubmit?: string;
  forceDesc?: string;
  verifyStatus?: string;
  totalVerifyStatus?: string;
  totalVeriftStatus?: string;

  warningStatus?: string;
  warningDesc?: string;
  submitUser?: string;
  submitTime?: string;
  reviewUser?: string;
  reviewTime?: string;
  auditSelfUser?: string;
  auditSelfTime?: string;
  auditSupUser?: string;
  auditSupTime?: string;
  lastWfOper?: string;
  backOutTimes?: number;
  saveLock?: string;
  innRepDeadline?: string;
  bankStep?: string;
  backoutUser?: string;
  backoutTime?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
  remark?: string;

  // Extra fields for UI
  caliberId?: string;
  reportName?: string;
  instName?: string;
  canForceSubmit?: string;
  needTotalVerify?: string;
  countDept?: number;
  lengthFlag?: string;
  deptId?: string;
  viewName?: string;
  info4web?: string;
  submitStatus?: string;

  // Custom field in old UI
  reportCode?: string;
  disabled?: boolean;
  progress?: string;
}

export interface ReportStatusParams {
  bankId?: string;
  dataDate?: string;
  reportId?: string;
  ssId?: string;
  taskTemplateId?: string;
  inputStatus?: string;
  submitUser?: string;
  all?: boolean;
}

export interface DataFillTableVo {
  beforeContent?: string;
  content?: string;
  reportName?: string;
}

export interface ExportReportParams {
  ssId: string;
  taskTemplateId?: string;
  reportIds: string[];
  dataDate: string;
  bankIds: string[];
  exportType?: 'both' | 'inst' | 'report';
}

export interface BatchReportSubmitResultVo {
  resultInfo?: any;
  reportStatusStore?: BeehiveReportStatus[];
  batchSubmitWithoutMemo?: string;
}

export interface AdjustmentReasonVo {
  id?: number | string;
  reportId?: string;
  bankId?: string;
  dataDate?: string;
  reason?: string;
  createBy?: string;
  createTime?: string;
}

export interface AdjustmentReasonParams {
  reportId?: string;
  bankId?: string;
  dataDate?: string;
}

export interface AdjustmentReasonAddParams {
  reportId: string;
  bankId: string;
  dataDate: string;
  reason: string;
}

export interface TaskInstanceVo {
  taskTemplateId: string;
  taskTemplateName: string;
  dataDate: string;
  taskStatus: string;
}
