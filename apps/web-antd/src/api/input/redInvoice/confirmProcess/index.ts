import type { InputRedInvoiceConfirmProcess } from './model';

import type { PageQuery } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  list = '/input/redInvoice/confirmProcess/list',
  export = '/input/redInvoice/confirmProcess/export',
}

export function listConfirmProcess(params?: PageQuery & Partial<InputRedInvoiceConfirmProcess>) {
  return requestClient.get<InputRedInvoiceConfirmProcess[]>(Api.list, { params });
}

export function exportConfirmProcess(data: Partial<InputRedInvoiceConfirmProcess>) {
  return commonExport(Api.export, data);
}
