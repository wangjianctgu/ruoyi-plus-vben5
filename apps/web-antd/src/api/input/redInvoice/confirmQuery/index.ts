import type { InputHzqrd } from './model';

import type { ID, PageQuery } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  export = '/input/hzqrd/export',
  info = '/input/hzqrd',
  list = '/input/hzqrd/list',
}

export function listConfirmQuery(params?: PageQuery & Partial<InputHzqrd>) {
  return requestClient.get<InputHzqrd[]>(Api.list, { params });
}

export function confirmQueryExport(data: Partial<InputHzqrd>) {
  return commonExport(Api.export, data);
}

export function confirmQueryInfo(id: ID) {
  return requestClient.get<InputHzqrd>(`${Api.info}/${id}`);
}

export function confirmQueryAdd(data: Partial<InputHzqrd>) {
  return requestClient.postWithMsg<void>(Api.info, data);
}

export function confirmQueryUpdate(data: Partial<InputHzqrd>) {
  return requestClient.putWithMsg<void>(Api.info, data);
}
