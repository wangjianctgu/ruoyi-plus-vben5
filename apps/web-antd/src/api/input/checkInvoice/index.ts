import type { PageQuery } from '#/api/common';
import type { InputBillInfo } from '#/api/input/billInfo/model';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  root = '/input/checkInvoice',
}

/**
 * 分页查询发票勾选列表
 */
export function checkInvoiceList(params?: PageQuery) {
  return requestClient.get<InputBillInfo[]>(`${Api.root}/list`, { params });
}

/**
 * 导出发票勾选列表
 */
export function exportCheckInvoice(params?: any) {
  return commonExport(`${Api.root}/export`, params ?? {});
}

/**
 * 导入发票勾选数据
 */
export function importCheckInvoice(file: File) {
  const formData = new FormData();
  formData.append('file', file);
  return requestClient.postWithMsg<void>(`${Api.root}/importData`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
}

/**
 * 下载发票勾选导入模板
 */
export function downloadCheckInvoiceTemplate() {
  return requestClient.post<Blob>(
    `${Api.root}/importTemplate`,
    {},
    {
      isTransformResponse: false,
      responseType: 'blob',
    },
  );
}

/**
 * 申请抵扣
 */
export function applyDeduction(ids: string[]) {
  return requestClient.postWithMsg<void>(`${Api.root}/applyDeduction`, ids);
}

/**
 * 申请不抵扣
 */
export function applyNoDeduction(ids: string[]) {
  return requestClient.postWithMsg<void>(`${Api.root}/applyNoDeduction`, ids);
}

/**
 * 撤销抵扣
 */
export function cancelDeduction(ids: string[]) {
  return requestClient.postWithMsg<void>(`${Api.root}/cancelDeduction`, ids);
}

/**
 * 撤销不抵扣
 */
export function cancelNoDeduction(ids: string[]) {
  return requestClient.postWithMsg<void>(`${Api.root}/cancelNoDeduction`, ids);
}