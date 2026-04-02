import type { InputRedInvoiceHzqrd } from './model';

import type { ID, PageQuery } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  export = '/input/redInvoice/hzqrd/export',
  info = '/input/redInvoice/hzqrd',
  list = '/input/redInvoice/hzqrd/list',
}

export function listRedInvoiceHzqrd(params?: PageQuery & Partial<InputRedInvoiceHzqrd>) {
  return requestClient.get<InputRedInvoiceHzqrd[]>(Api.list, { params });
}

export function redInvoiceHzqrdExport(data: Partial<InputRedInvoiceHzqrd>) {
  return commonExport(Api.export, data);
}

export function redInvoiceHzqrdInfo(id: ID) {
  return requestClient.get<InputRedInvoiceHzqrd>(`${Api.info}/${id}`);
}

export function redInvoiceHzqrdAdd(data: Partial<InputRedInvoiceHzqrd>) {
  return requestClient.postWithMsg<void>(Api.info, data);
}

export function redInvoiceHzqrdUpdate(data: Partial<InputRedInvoiceHzqrd>) {
  return requestClient.putWithMsg<void>(Api.info, data);
}

export function redInvoiceHzqrdRemove(ids: ID) {
  return requestClient.deleteWithMsg<void>(`${Api.info}/${ids}`);
}