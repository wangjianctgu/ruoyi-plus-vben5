import type { RequestResponse } from '@vben/request';

import type {
  AdjustmentReasonAddParams,
  AdjustmentReasonParams,
  AdjustmentReasonVo,
  AdvancedCompareAbnormalResult,
  AdvancedCompareContextParams,
  IntegratedExportParams,
  AdvancedCompareExportParams,
  AdvancedCompareMemo,
  AdvancedCompareMemoDeleteParams,
  AdvancedCompareMemoSaveParams,
  AdvancedCompareMeta,
  AdvancedCompareTrend,
  AdvancedCompareTrendParams,
  AdvancedCompareValues,
  AdvancedCompareValuesParams,
  BatchReportSubmitResultVo,
  BeehiveReportStatus,
  DataFillTableVo,
  ExportReportParams,
  ReportVerifyParams,
  ReportVerifyResult,
  ReportStatusParams,
  TaskInstanceVo,
} from './model';

import { requestClient } from '#/api/request';

/** 报表操作接口超时时间：10 分钟 */
const REPORT_OPERATE_TIMEOUT = 10 * 60 * 1000;

/**
 * 获取报表列表
 */
export function listReportsByTaskInstance(params: ReportStatusParams) {
  return requestClient.get<BeehiveReportStatus[]>('/beehive/dataFill/reports', {
    params,
  });
}

/**
 * 获取任务实例列表 (用于下拉选择)
 */
export function listForCombo(ssid: string) {
  return requestClient.get<TaskInstanceVo[]>(
    '/beehive/dataFill/taskInstancesForCombo',
    {
      params: { ssid },
    },
  );
}

/**
 * 获取报表填报 HTML
 */
export function getReportFill(params: {
  bankId: string;
  dataDate: string;
  editable?: string;
  reportId: string;
  ssId: string;
}) {
  return requestClient.get<DataFillTableVo>('/beehive/dataFill/view', {
    params,
  });
}

/**
 * 保存报表数据
 */
export function saveReportData(
  params: {
    bankId: string;
    dataDate: string;
    reportId: string;
    ssId: string;
  },
  data: Record<string, string>,
) {
  return requestClient.post<any>(
    '/beehive/reportOperate/saveReportData',
    data,
    {
      params,
      timeout: REPORT_OPERATE_TIMEOUT,
    },
  );
}

/**
 * 计算报表数据 (表间取数/汇总/计算)
 * operId: calc_report, total, calc
 */
export function calcReportData(
  params: {
    bankId: string;
    dataDate: string;
    operId: string;
    reportId: string;
    ssId: string;
  },
  data: Record<string, string>,
) {
  return requestClient.post<any>('/beehive/reportOperate/calc', data, {
    params,
    timeout: REPORT_OPERATE_TIMEOUT,
  });
}

/**
 * 校验报表数据 (校验/预警)
 * operId: verify, warning
 */
export function verifyReportData(
  params: ReportVerifyParams,
  data: Record<string, string>,
) {
  return requestClient.post<ReportVerifyResult>(
    '/beehive/reportOperate/verify',
    data,
    {
      params,
      timeout: REPORT_OPERATE_TIMEOUT,
    },
  );
}

/**
 * 查看模式校验报表数据
 * operId: verify, warning
 */
export function lookVerifyReportData(params: ReportVerifyParams) {
  return requestClient.get<ReportVerifyResult>(
    '/beehive/reportOperate/lookVerify',
    {
      params,
      timeout: REPORT_OPERATE_TIMEOUT,
    },
  );
}

/**
 * 恢复数据
 */
export function recoverReportData(params: {
  bankId: string;
  dataDate: string;
  reportId: string;
  ssId: string;
}) {
  return requestClient.post<any>('/beehive/reportOperate/recoverData', null, {
    params,
    timeout: REPORT_OPERATE_TIMEOUT,
  });
}

/**
 * 初始化报表数据
 */
export function initReportData(params: {
  bankId: string;
  dataDate: string;
  operId: string;
  reportId: string;
  ssId: string;
  taskTemplateId: string;
}) {
  return requestClient.post<void>('/beehive/reportOperate/initData', null, {
    params,
  });
}

/**
 * 批量操作报表
 */
export function batchReportOperation(params: {
  bankArr: string[];
  dataDate: string;
  operIdArr: string[];
  reportArr: string[];
  ssId: string;
  taskTemplateId: string;
}) {
  const queryParams = new URLSearchParams();
  queryParams.append('ssId', params.ssId);
  queryParams.append('taskTemplateId', params.taskTemplateId);
  queryParams.append('dataDate', params.dataDate);
  params.bankArr.forEach((bankId) => queryParams.append('bankArr', bankId));
  params.reportArr.forEach((reportId) =>
    queryParams.append('reportArr', reportId),
  );
  params.operIdArr.forEach((operId) => queryParams.append('operIdArr', operId));

  return requestClient.post<void>(
    `/beehive/reportOperate/batchOperation?${queryParams.toString()}`,
  );
}

/**
 * 正常提交报表
 */
export function normalSubmit(
  ssId: string,
  ttId: string,
  dataDate: string,
  reportBanks: string[],
) {
  const queryParams = new URLSearchParams();
  queryParams.append('ssId', ssId);
  queryParams.append('ttId', ttId);
  queryParams.append('dataDate', dataDate);
  reportBanks.forEach((rb) => queryParams.append('reportBanks', rb));

  return requestClient.post<BatchReportSubmitResultVo>(
    `/beehive/batchReportWorkflow/normalSubmit?${queryParams.toString()}`,
  );
}

/**
 * 导出报表数据
 */
export function export3Report(data: ExportReportParams) {
  return requestClient.post<Blob>('/beehive/dataFill/export3Report', data, {
    responseType: 'blob',
  });
}

/**
 * 综合查询导出
 */
export function exportIntegratedReport(params: IntegratedExportParams) {
  return requestClient.get<RequestResponse<Blob>>(
    '/beehive/dataFill/integrated/export',
    {
      params,
      isReturnNativeResponse: true,
      responseType: 'blob',
    },
  );
}

/**
 * 下载填报模板
 */
export function downloadTemplate() {
  return requestClient.get<Blob>('/beehive/dataFill/template', {
    responseType: 'blob',
  });
}

/**
 * 获取调整原因列表
 */
export function getAdjustmentReasonList(params: AdjustmentReasonParams) {
  return requestClient.get<{
    data?: any;
    rows: AdjustmentReasonVo[];
    total: number;
  }>('/beehive/dataFill/adjustmentReasons', { params });
}

/**
 * 添加调整原因
 */
export function insertAdjustmentReason(data: AdjustmentReasonAddParams) {
  return requestClient.post<void>('/beehive/dataFill/adjustmentReasons', data);
}

/**
 * 获取数据追溯
 */
export function getDataTrace(params: {
  bankId: string;
  colId: string;
  dataDate: string;
  nodeId?: string;
  reportId: string;
  rowId: string;
  ssId: string;
  taskTemplateId: string;
}) {
  return requestClient.get<any>('/beehive/dataFill/dataTrace', {
    params,
  });
}

/**
 * 获取扩展功能的点击单元格
 */
export function getClickableCells(
  type: string,
  params: Record<string, string>,
) {
  return requestClient.get<Record<string, any>>(
    `/beehive/dataFill/expansions/${type}/clickable-cells`,
    {
      params,
    },
  );
}

const ADVANCED_COMPARE_ROOT = '/beehive/dataFill/advancedCompare';

export function getAdvancedCompareMeta(params: AdvancedCompareContextParams) {
  return requestClient.get<AdvancedCompareMeta>(
    `${ADVANCED_COMPARE_ROOT}/meta`,
    {
      params,
    },
  );
}

export function getAdvancedCompareValues(params: AdvancedCompareValuesParams) {
  const query = new URLSearchParams();
  query.set('ssId', params.ssId);
  query.set('reportId', params.reportId);
  query.set('bankId', params.bankId);
  query.set('dataDate', params.dataDate);
  if (params.taskTemplateId) {
    query.set('taskTemplateId', params.taskTemplateId);
  }
  if (params.balanceRange !== undefined) {
    query.set('balanceRange', String(params.balanceRange));
  }
  if (params.rateRange !== undefined) {
    query.set('rateRange', String(params.rateRange));
  }
  params.columns.forEach((column) => query.append('columns', column));
  return requestClient.get<AdvancedCompareValues>(
    `${ADVANCED_COMPARE_ROOT}/values?${query.toString()}`,
  );
}

export function getAdvancedCompareTrend(params: AdvancedCompareTrendParams) {
  return requestClient.get<AdvancedCompareTrend>(
    `${ADVANCED_COMPARE_ROOT}/trend`,
    {
      params,
    },
  );
}

export function getAdvancedCompareMemos(params: AdvancedCompareTrendParams) {
  return requestClient.get<AdvancedCompareMemo[]>(
    `${ADVANCED_COMPARE_ROOT}/memos`,
    {
      params,
    },
  );
}

export function saveAdvancedCompareMemo(data: AdvancedCompareMemoSaveParams) {
  return requestClient.post<void>(`${ADVANCED_COMPARE_ROOT}/memos`, data);
}

export function deleteAdvancedCompareMemo(
  data: AdvancedCompareMemoDeleteParams,
) {
  return requestClient.delete<void>(`${ADVANCED_COMPARE_ROOT}/memos`, { data });
}

export function getAdvancedCompareAbnormalResults(
  params: AdvancedCompareTrendParams,
) {
  return requestClient.get<AdvancedCompareAbnormalResult[]>(
    `${ADVANCED_COMPARE_ROOT}/abnormal-results`,
    { params },
  );
}

export function exportAdvancedCompare(data: AdvancedCompareExportParams) {
  return requestClient.post<Blob>(`${ADVANCED_COMPARE_ROOT}/export`, data, {
    responseType: 'blob',
  });
}

/**
 * 获取扩展功能的单元格数据
 */

export function getCellExpandedData(
  type: string,
  params: Record<string, string>,
) {
  return requestClient.get<any>(
    `/beehive/dataFill/expansions/${type}/cell-expanded-data`,
    {
      params,
    },
  );
}

export function getFormulaClickableCells(params: any) {
  return getClickableCells('formulaCalcTrace', params);
}

export function getFormulaCellExpandedData(params: any) {
  return getCellExpandedData('formulaCalcTrace', params);
}

export function getCalculateTraceClickableCells(params: any) {
  return getClickableCells('calculateTrace', params);
}

export function getCalculateTraceCellExpandedData(params: any) {
  return getCellExpandedData('calculateTrace', params);
}

export function getDataModHistoryClickableCells(params: any) {
  return getClickableCells('dataHistory', params);
}

export function getDataModHistoryCellExpandedData(params: any) {
  return getCellExpandedData('dataHistory', params);
}

export function getCellFillInstructionClickableCells(params: any) {
  return getClickableCells('cellFillInstruction', params);
}

export function getCellFillInstructionCellExpandedData(params: any) {
  return getCellExpandedData('cellFillInstruction', params);
}

export function getTotalTraceClickableCells(params: any) {
  return getClickableCells('totalTrace', params);
}

export function getTotalTraceCellExpandedData(params: any) {
  return getCellExpandedData('totalTrace', params);
}

export function getIndicatorRelationsClickableCells(params: any) {
  return getClickableCells('cellRel', params);
}

export function getIndicatorRelationsCellExpandedData(params: any) {
  return getCellExpandedData('cellRel', params);
}

export function getDataAnalysisClickableCells(params: any) {
  return getClickableCells('dataAnalysis', params);
}

export function getDataAnalysisCellExpandedData(params: any) {
  return getCellExpandedData('dataAnalysis', params);
}

export function getDownBankCellExpandedData(params: any) {
  return getCellExpandedData('downBank', params);
}

/**
 * 获取报表状态树 (机构+报表树结构)
 */
export function getReportStatusTree(params: {
  dataDate: string;
  taskTemplateId: string;
}) {
  return requestClient.get<any[]>('/beehive/reportStatus/getReportListByTask', {
    params,
  });
}
/**
 * 综合查询报表数据
 */
export function queryReportFill(params: {
  bankId: string;
  dataDate: string;
  reportFreqence?: string;
  reportId: string;
  ssId: string;
  statisTerms?: string;
}) {
  return requestClient.get<string>('/beehive/dataFill/queryReportFill', {
    params,
  });
}

/**
 * 导入报表数据 (单个报表Excel导入)
 */
export function importReport(
  file: File,
  ssId: string,
  reportId: string,
  dataDate: string,
  bankId: string,
) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('ssId', ssId);
  formData.append('reportId', reportId);
  formData.append('dataDate', dataDate);
  formData.append('bankId', bankId);

  return requestClient.post<{
    cellTypeMismatchStr?: string;
    modifyList?: Array<{
      name: string;
      oldValue: string;
      value: string;
    }>;
  }>('/beehive/dataFill/importReport', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    timeout: 60_000, // 设置60秒超时，因为文件上传可能需要较长时间
  });
}
