import type { PageQuery } from '#/api/common';
import type { InputBillInfo } from '#/api/input/billInfo/model';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  root = '/input/invoiceVerify',
}

/**
 * 分页查询发票查验列表
 */
export function invoiceVerifyList(params?: PageQuery) {
  return requestClient.get<InputBillInfo[]>(`${Api.root}/list`, { params });
}

/**
 * 导出发票查验列表
 */
export function exportInvoiceVerify(params?: any) {
  return commonExport(`${Api.root}/export`, params ?? {});
}

/**
 * 发票查验
 */
export function verifyInvoice(ids: string[]) {
  return requestClient.postWithMsg<void>(`${Api.root}/verify`, ids);
}

/**
 * 导入发票查验数据
 */
export function importInvoiceVerify(file: File) {
  const formData = new FormData();
  formData.append('file', file);
  return requestClient.postWithMsg<void>(`${Api.root}/importData`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
}

/**
 * 下载发票查验导入模板
 */
export function downloadInvoiceVerifyTemplate() {
  return requestClient.post<Blob>(
    `${Api.root}/importTemplate`,
    {},
    {
      isTransformResponse: false,
      responseType: 'blob',
    },
  );
}