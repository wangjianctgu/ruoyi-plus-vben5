import type { InputRedInvoiceConfirmProcess } from './model';

import type { PageQuery } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  list = '/input/redInvoice/confirmProcess/list',
}

export function listConfirmProcess(params?: PageQuery & Partial<InputRedInvoiceConfirmProcess>) {
  return requestClient.get<InputRedInvoiceConfirmProcess[]>(Api.list, { params });
}
