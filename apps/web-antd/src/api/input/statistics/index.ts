import type {
  AmountAnalysis,
  InputBillTrend,
  InvoiceTypeTaxRatio,
  RegionAnalysis,
  SupplierAnalysis,
  TaxRateAnalysis,
} from './model';

import { requestClient } from '#/api/request';

enum Api {
  root = '/input/statistics',
}

/**
 * 查询发票类型税额比
 */
export function getInvoiceTypeTaxRatio() {
  return requestClient.get<InvoiceTypeTaxRatio[]>(`${Api.root}/invoiceTypeTaxRatio`);
}

/**
 * 查询进项随额走势
 */
export function getInputBillTrend() {
  return requestClient.get<InputBillTrend[]>(`${Api.root}/inputBillTrend`);
}

/**
 * 查询供应商分析数据
 */
export function getSupplierAnalysis() {
  return requestClient.get<SupplierAnalysis[]>(`${Api.root}/supplierAnalysis`);
}

/**
 * 查询税率分析数据
 */
export function getTaxRateAnalysis() {
  return requestClient.get<TaxRateAnalysis[]>(`${Api.root}/taxRateAnalysis`);
}

/**
 * 查询地区分析数据
 */
export function getRegionAnalysis() {
  return requestClient.get<RegionAnalysis[]>(`${Api.root}/regionAnalysis`);
}

/**
 * 查询金额分析数据
 */
export function getAmountAnalysis() {
  return requestClient.get<AmountAnalysis[]>(`${Api.root}/amountAnalysis`);
}
