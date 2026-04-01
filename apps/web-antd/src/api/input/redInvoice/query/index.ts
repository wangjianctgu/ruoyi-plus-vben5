import type { InputRedInvoiceQuery } from './model';

import type { PageQuery } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  list = '/input/redInvoice/query/list',
}

export function listQuery(params?: PageQuery & Partial<InputRedInvoiceQuery>) {
  return requestClient.get<InputRedInvoiceQuery[]>(Api.list, { params });
}
