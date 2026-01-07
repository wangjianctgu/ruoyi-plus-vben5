export interface ReportStatusRecord {
  brsId: number | string;
  taskTemplateId: string;
  reportId: string;
  bankId: string;
  dataDate: string;
  inputStatus: string;
  verifyStatus: string;
  totalVeriftStatus: string;
  warningStatus: string;
  submitUser?: string;
  submitTime?: string;
  reviewUser?: string;
  reviewTime?: string;
  auditSelfUser?: string;
  auditSelfTime?: string;
  auditSupUser?: string;
  auditSupTime?: string;
  remark?: string;
}

export interface ReportStatusQueryParams {
  pageNum?: number;
  pageSize?: number;
  ssId: string;
  inputStatus?: string;
  taskInstance?: string;
  taskTemplateId?: string;
  dataDate?: string;
  reportId?: string;
  bankId?: string;
}

export interface BatchReviewParams {
  brsIds: (number | string)[];
  pass: boolean;
  passOrNotInfo?: string;
}

export interface BatchCallbackParams {
  brsIds: (number | string)[];
  passOrNotInfo: string;
}

export interface ReportStatusListResponse {
  rows: ReportStatusRecord[];
  total: number;
}
