import type { InputRedInvoiceApply } from './model';

import type { PageQuery } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  export = '/input/redInvoice/apply/export',
  list = '/input/redInvoice/apply/list',
}

export function listApply(params?: PageQuery & Partial<InputRedInvoiceApply>) {
  return requestClient.get<InputRedInvoiceApply[]>(Api.list, { params });
}

export function exportApply(data?: Partial<InputRedInvoiceApply>) {
  return commonExport(Api.export, data ?? {});
}
