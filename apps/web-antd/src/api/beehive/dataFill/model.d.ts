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

export interface IntegratedExportParams {
  ssId: string;
  reportId: string;
  dataDate: string;
  bankId: string;
  includeStatistics?: boolean;
}

export interface ReportVerifyParams {
  bankId: string;
  dataDate: string;
  operId: string;
  reportId: string;
  ssId: string;
  taskTemplateId?: string;
}

export interface ReportVerifyResult {
  cellStyles?: Record<string, string>;
  reportStatus?: BeehiveReportStatus;
  resultL?: Record<string, any>;
  verifyMsg?: string;
  totalVerifyMsg?: string;
  warningMsg?: string;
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

export interface AdvancedCompareContextParams {
  bankId: string;
  dataDate: string;
  reportId: string;
  ssId: string;
  taskTemplateId?: string;
}

export interface AdvancedCompareColumn {
  key: string;
  label: string;
  kind: 'action' | 'icon' | 'number' | 'percent';
  group: 'abnormal' | 'base' | 'subBank';
  trendType: 'bar' | 'line' | 'none';
}

export interface AdvancedCompareSubBank {
  bankId: string;
  bankName: string;
  key: string;
}

export interface AdvancedCompareRow {
  indexId: string;
  rowId: string;
  colId: string;
  rowName: string;
  colName: string;
  indexName: string;
  percentage: boolean;
  numeric: boolean;
  precisionNum?: number;
}

export interface AdvancedCompareMeta {
  reportName: string;
  bankName: string;
  reportFreqence: string;
  baseUnit: number;
  abnormalEnabled: boolean;
  balanceRange: string;
  rateRange: string;
  columns: AdvancedCompareColumn[];
  subBanks: AdvancedCompareSubBank[];
  rows: AdvancedCompareRow[];
}

export interface AdvancedCompareValuesParams extends AdvancedCompareContextParams {
  columns: string[];
  balanceRange?: number | string;
  rateRange?: number | string;
}

export interface AdvancedCompareValueItem {
  columnKey: string;
  unavailableReason?: string;
  values: Record<string, string>;
}

export interface AdvancedCompareValues {
  items: AdvancedCompareValueItem[];
}

export interface AdvancedCompareTrendParams extends AdvancedCompareContextParams {
  rowId: string;
  colId: string;
  metricKey: string;
}

export interface AdvancedCompareTrendPoint {
  date: string;
  value: string;
}

export interface AdvancedCompareTrend {
  chartType: 'bar' | 'line';
  points: AdvancedCompareTrendPoint[];
}

export interface AdvancedCompareMemo {
  subKey: string;
  theTimeStamp: string;
  userId: string;
  theMemo?: string;
  ossId?: number;
  fileName?: string;
  createTime?: string;
}

export interface AdvancedCompareMemoSaveParams extends AdvancedCompareContextParams {
  rowId: string;
  colId: string;
  theMemo?: string;
  ossId?: number | string;
  fileName?: string;
}

export interface AdvancedCompareMemoDeleteParams {
  subKey: string;
  theTimeStamp: string;
  userId: string;
}

export interface AdvancedCompareAbnormalResult {
  thresholdType?: string;
  lastDate?: string;
  abnDesc?: string;
  lastVal?: string;
  currentVal?: string;
  thresholdVal?: string;
  thresholdStatus?: string;
  analysisTime?: string;
}

export interface AdvancedCompareExportParams extends AdvancedCompareContextParams {
  columns: string[];
  unit?: number;
  precision?: number;
  balanceRange?: number | string;
  rateRange?: number | string;
}
