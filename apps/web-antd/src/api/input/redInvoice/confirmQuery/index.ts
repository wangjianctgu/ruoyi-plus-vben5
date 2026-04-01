import type { InputRedInvoiceConfirmQuery } from './model';

import type { PageQuery } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  list = '/input/redInvoice/confirmQuery/list',
}

export function listConfirmQuery(params?: PageQuery & Partial<InputRedInvoiceConfirmQuery>) {
  return requestClient.get<InputRedInvoiceConfirmQuery[]>(Api.list, { params });
}
