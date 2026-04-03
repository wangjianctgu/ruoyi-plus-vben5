import type { BaseEntity } from '#/api/common';

export interface InputBillCheckweight extends BaseEntity {
  amount?: number | string;
  batchId?: string;
  checkweightResult?: string;
  createTime?: string;
  id: string;
  importDate?: string;
  invoiceCode?: string;
  invoiceNo?: string;
  matchedInvoiceCode?: string;
  matchedInvoiceNo?: string;
  orderNo?: string;
  sourceBillId?: string;
}

export interface InputBillCheckweightImportError {
  invoiceNo?: string;
  message?: string;
  orderNo?: string;
  rowNum?: number;
}

export interface InputBillCheckweightImportResult {
  batchId?: string;
  errors: InputBillCheckweightImportError[];
  message?: string;
  success: boolean;
  successRows: number;
  totalRows: number;
}

export interface ApiResponse<T> {
  code: number;
  data?: T;
  msg?: string;
  [key: string]: any;
}
