import type { InputEimsHzqrd } from './model';

import type { ID, PageQuery } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  export = '/input/redInvoice/query/export',
  info = '/input/redInvoice/query',
  list = '/input/redInvoice/query/list',
}

export function listQuery(params?: PageQuery & Partial<InputEimsHzqrd>) {
  return requestClient.get<InputEimsHzqrd[]>(Api.list, { params });
}

export function queryExport(data: Partial<InputEimsHzqrd>) {
  return commonExport(Api.export, data);
}

export function queryInfo(id: ID) {
  return requestClient.get<InputEimsHzqrd>(`${Api.info}/${id}`);
}

export function queryUpdate(data: Partial<InputEimsHzqrd>) {
  return requestClient.putWithMsg<void>(Api.info, data);
}
