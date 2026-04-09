import type { InvoiceTypeTaxRatio } from './model';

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