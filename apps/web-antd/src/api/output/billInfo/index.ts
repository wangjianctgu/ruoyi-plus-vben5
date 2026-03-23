import type { BillInfo, BillInfoQuery, BillSample } from './model';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  root = '/output/billInfo',
  list = '/output/billInfo/list',
  export = '/output/billInfo/export',
  sample = '/output/billInfo/sample',
}

export function listBillInfo(params?: BillInfoQuery) {
  return requestClient.get<{ rows: BillInfo[]; total: number }>(Api.list, {
    params,
  });
}

export function getBillInfo(billId: string) {
  return requestClient.get<BillInfo>(`${Api.root}/${billId}`);
}

export function addBillInfo(data: Partial<BillInfo>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

export function updateBillInfo(data: Partial<BillInfo>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

export function removeBillInfo(billIds: string[]) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${billIds}`);
}

export function exportBillInfo(data: Partial<BillInfoQuery>) {
  return commonExport(Api.export, data);
}

export function getBillSample(billId: string) {
  return requestClient.get<BillSample>(`${Api.sample}/${billId}`);
}
