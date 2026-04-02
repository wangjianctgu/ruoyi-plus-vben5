import type { InputRedInvoiceConfirmQuery } from './model';

import type { ID, PageQuery } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  export = '/input/redInvoice/confirmQuery/export',
  info = '/input/redInvoice/confirmQuery',
  list = '/input/redInvoice/confirmQuery/list',
}

export function listConfirmQuery(params?: PageQuery & Partial<InputRedInvoiceConfirmQuery>) {
  return requestClient.get<InputRedInvoiceConfirmQuery[]>(Api.list, { params });
}

export function confirmQueryExport(data: Partial<InputRedInvoiceConfirmQuery>) {
  return commonExport(Api.export, data);
}

export function confirmQueryInfo(id: ID) {
  return requestClient.get<InputRedInvoiceConfirmQuery>(`${Api.info}/${id}`);
}

export function confirmQueryAdd(data: Partial<InputRedInvoiceConfirmQuery>) {
  return requestClient.postWithMsg<void>(Api.info, data);
}

export function confirmQueryUpdate(data: Partial<InputRedInvoiceConfirmQuery>) {
  return requestClient.putWithMsg<void>(Api.info, data);
}
