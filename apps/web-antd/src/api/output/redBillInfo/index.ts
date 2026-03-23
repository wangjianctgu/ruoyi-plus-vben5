/**
 * 红票信息 API
 */
import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';
import type {
  RedBillInfo,
  BillInfoQuery,
  CheckRefuseParams,
  RedFlushVerifyParams,
  RedInvoiceRefuseParams,
  DownloadParams,
} from './model';

// ==================== 红冲申请相关 ====================

/**
 * 查询[已开票]的数电蓝票列表（红冲申请）
 */
export function listRedApplyBillInfo(params: BillInfoQuery) {
  return requestClient.get<{ rows: RedBillInfo[]; total: number }>(
    '/output/redBillInfo/redApply/list',
    { params },
  );
}

/**
 * 获取[已开票]的数电蓝票详细信息（红冲申请）
 */
export function getRedApplyBillInfo(billId: string) {
  return requestClient.get<RedBillInfo>(`/output/redBillInfo/redApply/${billId}`);
}

/**
 * 红冲申请
 */
export function redApplyBillInfo(billIds: string) {
  return requestClient.put(`/output/redBillInfo/redApply/${billIds}`);
}

export function exportRedApplyBillInfo(data: Partial<BillInfoQuery>) {
  return commonExport('/output/redBillInfo/redApply/export', data);
}

// ==================== 红冲审核相关 ====================

/**
 * 查询[红冲申请待审核]的数电红票列表
 */
export function listRedCheckBillInfo(params: BillInfoQuery) {
  return requestClient.get<{ rows: RedBillInfo[]; total: number }>(
    '/output/redBillInfo/redCheck/list',
    { params },
  );
}

/**
 * 获取[红冲申请待审核]的数电红票详细信息
 */
export function getRedCheckBillInfo(billId: string) {
  return requestClient.get<RedBillInfo>(`/output/redBillInfo/redCheck/${billId}`);
}

/**
 * 红冲审核通过
 */
export function redCheckAgreeBillInfo(billIds: string) {
  return requestClient.put(`/output/redBillInfo/redCheck/redCheckAgree/${billIds}`);
}

/**
 * 红冲审核拒绝
 */
export function redCheckRefuseBillInfo(data: CheckRefuseParams) {
  return requestClient.put('/output/redBillInfo/redCheck/redCheckRefuse', data);
}

export function exportRedCheckBillInfo(data: Partial<BillInfoQuery>) {
  return commonExport('/output/redBillInfo/redCheck/export', data);
}

// ==================== 红票红冲相关 ====================

/**
 * 查询[红冲申请已审核待红冲]的数电红票列表
 */
export function listRedFlushBillInfo(params: BillInfoQuery) {
  return requestClient.get<{ rows: RedBillInfo[]; total: number }>(
    '/output/redBillInfo/redFlush/list',
    { params },
  );
}

/**
 * 获取[红冲申请已审核待红冲]的数电红票详细信息
 */
export function getRedFlushBillInfo(billId: string) {
  return requestClient.get<RedBillInfo>(`/output/redBillInfo/redFlush/${billId}`);
}

/**
 * 红字确认单查询
 */
export function getVerifySheet(data: Record<string, any>) {
  return requestClient.post('/output/redBillInfo/redFlush/getVerifySheet', data);
}

/**
 * 红票红冲
 */
export function redFlushAgreeBillInfo(billIds: string) {
  return requestClient.put(`/output/redBillInfo/redFlush/redFlushAgree/${billIds}`, null, {
    timeout: 60000,
  });
}

/**
 * 红字确认单确认
 */
export function redFlushVerify(data: RedFlushVerifyParams) {
  return requestClient.put('/output/redBillInfo/redFlush/verify', data, {
    timeout: 60000,
  });
}

/**
 * 红票撤销
 */
export function redFlushRefuseBillInfo(billIds: string) {
  return requestClient.put(`/output/redBillInfo/redFlush/redFlushRefuse/${billIds}`);
}

export function exportRedFlushBillInfo(data: Partial<BillInfoQuery>) {
  return commonExport('/output/redBillInfo/redFlush/export', data);
}

// ==================== 红冲开票相关 ====================

/**
 * 查询[红冲待开票]的数电红票列表
 */
export function listRedInvoiceBillInfo(params: BillInfoQuery) {
  return requestClient.get<{ rows: RedBillInfo[]; total: number }>(
    '/output/redBillInfo/redInvoice/list',
    { params },
  );
}

/**
 * 获取[红冲待开票]的数电红票详细信息
 */
export function getRedInvoiceBillInfo(billId: string) {
  return requestClient.get<RedBillInfo>(`/output/redBillInfo/redInvoice/${billId}`);
}

/**
 * 红冲开票
 */
export function redInvoiceAgreeBillInfo(billIds: string) {
  return requestClient.put(`/output/redBillInfo/redInvoice/redInvoiceAgree/${billIds}`, null, {
    timeout: 60000,
  });
}

/**
 * 红冲撤回
 */
export function redInvoiceRefuseBillInfo(data: RedInvoiceRefuseParams) {
  return requestClient.put('/output/redBillInfo/redInvoice/redInvoiceRefuse', data, {
    timeout: 60000,
  });
}

export function exportRedInvoiceBillInfo(data: Partial<BillInfoQuery>) {
  return commonExport('/output/redBillInfo/redInvoice/export', data);
}

// ==================== 红票完成相关 ====================

/**
 * 查询[红冲开票完成]的数电红票列表
 */
export function listRedCompleteBillInfo(params: BillInfoQuery) {
  return requestClient.get<{ rows: RedBillInfo[]; total: number }>(
    '/output/redBillInfo/redComplete/list',
    { params },
  );
}

/**
 * 获取[红冲开票完成]的数电红票详细信息
 */
export function getRedCompleteBillInfo(billId: string) {
  return requestClient.get<RedBillInfo>(`/output/redBillInfo/redComplete/${billId}`);
}

/**
 * 红票重开
 */
export function redCompleteAgainBillInfo(billIds: string) {
  return requestClient.put(`/output/redBillInfo/redComplete/redCompleteAgain/${billIds}`, null, {
    timeout: 60000,
  });
}

/**
 * 红票下载
 */
export function redCompleteDownloadBillInfo(data: DownloadParams) {
  return requestClient.put<{ pdfUrl: string }>(
    '/output/redBillInfo/redComplete/redCompleteDownload',
    data,
    { timeout: 60000 },
  );
}

export function exportRedCompleteBillInfo(data: Partial<BillInfoQuery>) {
  return commonExport('/output/redBillInfo/redComplete/export', data);
}
