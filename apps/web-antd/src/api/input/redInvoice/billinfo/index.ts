import type { InputBillInfo } from './model';

import type { ID, IDS, PageQuery } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  export = '/input/billinfo/export',
  list = '/input/billinfo/list',
  root = '/input/billinfo',
}

export function billInfoList(params?: PageQuery & Partial<InputBillInfo>) {
  return requestClient.get<InputBillInfo[]>(Api.list, { params });
}

export function billInfoExport(data: Partial<InputBillInfo>) {
  return commonExport(Api.export, data);
}

export function billInfoInfo(id: ID) {
  return requestClient.get<InputBillInfo>(`${Api.root}/${id}`);
}

export function billInfoAdd(data: Partial<InputBillInfo>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

export function billInfoUpdate(data: Partial<InputBillInfo>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

export function billInfoRemove(ids: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${ids}`);
}
