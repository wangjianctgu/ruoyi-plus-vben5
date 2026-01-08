import type { ReportDesign } from './model';

import { requestClient } from '#/api/request';

enum Api {
  report = '/beehive/report',
  root = '/beehive/reportDesign',
}

/** 子系统ID常量 */
export const SUBSYSTEM_ID = 'R1104';

// ================== 报表列表相关 ==================

/**
 * 查询报表信息列表（分页）
 */
export function listReport(params?: ReportDesign.ReportParams) {
  return requestClient.get<any>(`${Api.report}/list`, { params });
}

/**
 * 查询所有报表信息列表
 */
export function listReportAll(params?: ReportDesign.ReportParams) {
  return requestClient.get<ReportDesign.ReportRecord[]>(
    `${Api.report}/listAll`,
    { params },
  );
}

/**
 * 获取报表详细信息
 */
export function getReportInfo(reportId: string) {
  return requestClient.post<ReportDesign.ReportRecord>(
    `${Api.root}/getReportInfo`,
    null,
    { params: { reportId } },
  );
}

/**
 * 设置报表信息
 */
export function setReportInfo(data: ReportDesign.ReportRecord) {
  return requestClient.postWithMsg<void>(`${Api.root}/setReportInfo`, data);
}

/**
 * 删除报表（含物理表选项）
 */
export function deleteReport(reportId: string, deletePhysical: string = 'N') {
  return requestClient.deleteWithMsg<void>(`${Api.root}/deleteReport`, {
    params: { reportId, deletePhysical },
  });
}

// ================== 口径相关 ==================

/**
 * 获取口径列表
 */
export function getCalibers(reportId: string) {
  return requestClient.post<ReportDesign.Caliber[]>(
    `${Api.root}/getCalibers`,
    null,
    { params: { reportId } },
  );
}

/**
 * 获取最新口径
 */
export function getLastCaliber(reportId: string) {
  return requestClient.get<ReportDesign.Caliber>(`${Api.root}/getLastCaliber`, {
    params: { reportId },
  });
}

/**
 * 设置口径
 */
export function setCaliber(data: ReportDesign.CaliberParams) {
  return requestClient.postWithMsg<void>(`${Api.root}/setCaliber`, data);
}

/**
 * 删除口径
 */
export function deleteCaliber(params: {
  caliberId: string;
  lastCaliberId: string;
  lastEndDate: string;
  ssid: string;
}) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/deleteCaliber`, {
    params,
  });
}

// ================== 渲染相关 ==================

/**
 * 渲染报表
 */
export function renderReport(caliberId: string, renderType: string) {
  return requestClient.post<string>(`${Api.root}/render`, null, {
    params: { caliberId, renderType },
  });
}

// ================== 行/列/单元格相关 ==================

/**
 * 获取行数据
 */
export function getRows(caliberId: string, num: number = -1) {
  return requestClient.post<ReportDesign.RowData[]>(
    `${Api.root}/getRows`,
    null,
    { params: { caliberId, num } },
  );
}

/**
 * 设置行数据
 */
export function setRows(data: ReportDesign.RowData[], caliberId: string) {
  return requestClient.postWithMsg<void>(`${Api.root}/setRows`, data, {
    params: { caliberId },
  });
}

/**
 * 获取列数据
 */
export function getCols(caliberId: string, num: number = -1) {
  return requestClient.post<ReportDesign.ColData[]>(
    `${Api.root}/getCols`,
    null,
    { params: { caliberId, num } },
  );
}

/**
 * 设置列数据
 */
export function setCols(data: ReportDesign.ColData[], caliberId: string) {
  return requestClient.postWithMsg<void>(`${Api.root}/setCols`, data, {
    params: { caliberId },
  });
}

/**
 * 获取单元格信息
 */
export function getCell(caliberId: string, rowId: string, colId: string) {
  return requestClient.get<ReportDesign.CellData>(`${Api.root}/getCell`, {
    params: { caliberId, rowId, colId },
  });
}

/**
 * 设置单元格信息
 */
export function setCell(data: ReportDesign.CellData) {
  return requestClient.postWithMsg<void>(`${Api.root}/setCell`, data);
}

// ================== 公式相关 ==================

/**
 * 获取函数列表
 */
export function getFunctions() {
  return requestClient.get<ReportDesign.ExpressModel[]>(
    `${Api.root}/functions`,
  );
}

/**
 * 获取公式操作类型列表
 */
export function getOperationList() {
  return requestClient.get<ReportDesign.OperationType[]>(
    `${Api.root}/getOperationList`,
  );
}

/**
 * 获取公式
 */
export function getFormula(caliberId: string, rowId: string, colId: string) {
  return requestClient.get<ReportDesign.Formula[]>(`${Api.root}/getFormula`, {
    params: { caliberId, rowId, colId },
  });
}

/**
 * 测试公式
 */
export function testFormula(
  data: ReportDesign.Formula[],
  caliberId: string,
  rowId: string,
  colId: string,
) {
  return requestClient.post<string>(`${Api.root}/testFormula`, data, {
    params: { caliberId, rowId, colId },
  });
}

/**
 * 设置公式
 */
export function setFormula(
  data: ReportDesign.Formula[],
  caliberId: string,
  rowId: string,
  colId: string,
) {
  return requestClient.postWithMsg<void>(`${Api.root}/setFormula`, data, {
    params: { caliberId, rowId, colId },
  });
}

// ================== 导入导出相关 ==================

/**
 * 上传报表模板
 */
export function uploadReportTemplate(formData: FormData) {
  return requestClient.post<any>(`${Api.root}/uploadReportTemplate`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}

/**
 * 快速导出报表
 */
export function exportQuick(
  caliberId: string,
  reportId: string,
  type: string,
  formulas?: string,
) {
  return requestClient.post(`${Api.root}/exportQuick`, null, {
    params: { caliberId, reportId, type, formulas },
    responseType: 'blob',
  });
}

/**
 * 快速导入报表
 */
export function uploadQuick(
  formData: FormData,
  caliberId: string,
  reportId: string,
  type: string,
) {
  return requestClient.post<any>(`${Api.root}/uploadQuick`, formData, {
    params: { caliberId, reportId, type },
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}

/**
 * 发布报表
 */
export function reportRelease(reportId: string, caliberId: string) {
  return requestClient.postWithMsg<void>(`${Api.root}/reportRelease`, null, {
    params: { reportId, caliberId },
  });
}

// ================== 制度升级相关 ==================

/**
 * 制度升级
 */
export function beeUpload(formData: FormData) {
  return requestClient.post<string>(`${Api.root}/beeUpload`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}

/**
 * 生成制度
 */
export function makeBee(formData: FormData) {
  return requestClient.post(`${Api.root}/makeBee`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    responseType: 'blob',
    timeout: 5 * 60 * 1000,
  });
}

/**
 * 历史口径导入
 */
export function historyUpload(formData: FormData) {
  return requestClient.post<string>(`${Api.root}/historyUpload`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 60_000,
  });
}

/**
 * 公式导入
 */
export function uploadFormulas(formData: FormData) {
  return requestClient.post<string>(`${Api.root}/uploadFormulas`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 60_000,
  });
}

// ================== 批量操作相关 ==================

/**
 * 批量导出非制度公式
 */
export function batchExportFormula(ssId: string, reportIds: string[]) {
  const formData = new FormData();
  formData.append('ssId', ssId);
  reportIds.forEach((id) => {
    formData.append('reportIds', id);
  });
  return requestClient.post(`${Api.root}/batchExportFormula`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    responseType: 'blob',
  });
}

/**
 * 批量发布报表
 */
export function batchReportRelease(ssId: string, reportIds: string[]) {
  const formData = new FormData();
  formData.append('ssId', ssId);
  reportIds.forEach((id) => {
    formData.append('reportIds', id);
  });
  return requestClient.post<string>(
    `${Api.root}/batchReportRelease`,
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
    },
  );
}

/**
 * 批量生成公式描述
 */
export function batchGenerateFmlDesc(reportIds: string[]) {
  const formData = new FormData();
  reportIds.forEach((id) => {
    formData.append('reportIds', id);
  });
  return requestClient.post<string>(
    `${Api.root}/batchGenerateFmlDesc`,
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
    },
  );
}

// ================== 日志相关 ==================

/**
 * 获取日志数据
 */
export function getLogData(params: { start?: number; threadId: string }) {
  return requestClient.get<any>('/beehive/onlineLog/refreshOnlineLog', {
    params,
  });
}

// ================== 部门授权相关 ==================

/**
 * 设置部门单元格权限
 */
export function setDeptCell(data: any) {
  return requestClient.post<void>(`${Api.root}/setDeptCell`, data);
}
