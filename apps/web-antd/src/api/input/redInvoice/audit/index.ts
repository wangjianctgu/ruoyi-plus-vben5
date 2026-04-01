import type { InputRedInvoiceAudit } from './model';

import type { PageQuery } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  list = '/input/redInvoice/audit/list',
}

export function listAudit(params?: PageQuery & Partial<InputRedInvoiceAudit>) {
  return requestClient.get<InputRedInvoiceAudit[]>(Api.list, { params });
}
