/**
 * 蓝票信息 API
 */
import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';
import type { BlueBillInfo, BillInfoQuery, CheckRefuseParams } from './model';

// ==================== 审核相关 ====================

/**
 * 查询[提交待审核]的数电蓝票列表
 */
export function listCheckBillInfo(params: BillInfoQuery) {
  return requestClient.get<{ rows: BlueBillInfo[]; total: number }>(
    '/output/blueBillInfo/check/list',
    { params }
  );
}

/**
 * 获取[提交待审核]的数电蓝票详细信息
 */
export function getCheckBillInfo(billId: string) {
  return requestClient.get<BlueBillInfo>(`/output/blueBillInfo/check/${billId}`);
}

/**
 * 审核通过
 */
export function checkAgreeBillInfo(billIds: string) {
  return requestClient.put(`/output/blueBillInfo/check/checkAgree/${billIds}`);
}

/**
 * 审核拒绝
 */
export function checkRefuseBillInfo(data: CheckRefuseParams) {
  return requestClient.put('/output/blueBillInfo/check/checkRefuse', data);
}

export function exportCheckBillInfo(data: Partial<BillInfoQuery>) {
  return commonExport('/output/blueBillInfo/check/export', data);
}

// ==================== 编辑相关 ====================

/**
 * 查询[编辑中]的数电蓝票列表
 */
export function listEditBillInfo(params: BillInfoQuery) {
  return requestClient.get<{ rows: BlueBillInfo[]; total: number }>(
    '/output/blueBillInfo/edit/list',
    { params }
  );
}

/**
 * 获取[编辑中]的数电蓝票详细信息
 */
export function getEditBillInfo(billId: string) {
  return requestClient.get<BlueBillInfo>(`/output/blueBillInfo/edit/${billId}`);
}

/**
 * 提交审核
 */
export function commitBillInfo(billIds: string) {
  return requestClient.put(`/output/blueBillInfo/edit/commit/${billIds}`);
}

/**
 * 修改蓝票信息
 */
export function updateBillInfo(data: BlueBillInfo) {
  return requestClient.put('/output/blueBillInfo/edit', data);
}

/**
 * 撤销开票申请
 */
export function undoBillInfo(billIds: string) {
  return requestClient.put(`/output/blueBillInfo/edit/undo/${billIds}`);
}

export function exportEditBillInfo(data: Partial<BillInfoQuery>) {
  return commonExport('/output/blueBillInfo/edit/export', data);
}

// ==================== 开票相关 ====================

/**
 * 查询[待开票]的数电蓝票列表
 */
export function listInvoiceBillInfo(params: BillInfoQuery) {
  return requestClient.get<{ rows: BlueBillInfo[]; total: number }>(
    '/output/blueBillInfo/invoice/list',
    { params }
  );
}

/**
 * 获取[待开票]的数电蓝票详细信息
 */
export function getInvoiceBillInfo(billId: string) {
  return requestClient.get<BlueBillInfo>(`/output/blueBillInfo/invoice/${billId}`);
}

/**
 * 蓝票开票
 */
export function invoiceAgreeBillInfo(billIds: string) {
  return requestClient.put(`/output/blueBillInfo/invoice/invoiceAgree/${billIds}`);
}

export function invoiceAgreeBillInfoRaw(billIds: string) {
  return requestClient.put<{ code: number; data?: any; msg?: string }>(
    `/output/blueBillInfo/invoice/invoiceAgree/${billIds}`,
    undefined,
    {
      errorMessageMode: 'none',
      isTransformResponse: false,
    },
  );
}

/**
 * 撤销提交
 */
export function invoiceRefuseBillInfo(billIds: string) {
  return requestClient.put(`/output/blueBillInfo/invoice/invoiceRefuse/${billIds}`);
}

export function exportInvoiceBillInfo(data: Partial<BillInfoQuery>) {
  return commonExport('/output/blueBillInfo/invoice/export', data);
}

// ==================== 完成相关 ====================

/**
 * 查询[开票完成]的数电蓝票列表
 */
export function listCompleteBillInfo(params: BillInfoQuery) {
  return requestClient.get<{ rows: BlueBillInfo[]; total: number }>(
    '/output/blueBillInfo/complete/list',
    { params }
  );
}

/**
 * 获取[开票完成]的数电蓝票详细信息
 */
export function getCompleteBillInfo(billId: string) {
  return requestClient.get<BlueBillInfo>(`/output/blueBillInfo/complete/${billId}`);
}

/**
 * 蓝票下载
 */
export function completeDownloadBillInfo(data: {
  downflag: string;
  nsrsbh: string;
  fphm: string;
  kprq: string;
  addSeal?: string;
}) {
  return requestClient.put<{ pdfUrl: string }>('/output/blueBillInfo/complete/completeDownload', data);
}

/**
 * 蓝票重开
 */
export function completeAgainBillInfo(billIds: string) {
  return requestClient.post(`/output/blueBillInfo/complete/again/${billIds}`);
}

export function exportCompleteBillInfo(data: Partial<BillInfoQuery>) {
  return commonExport('/output/blueBillInfo/complete/export', data);
}
