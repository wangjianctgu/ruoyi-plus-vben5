/**
 * 数电发票明细信息 API
 */
import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';
import type { BillItemInfo, BillItemInfoQuery } from './model';

enum Api {
  root = '/output/billItemInfo',
  list = '/output/billItemInfo/list',
  export = '/output/billItemInfo/export',
}

export function listBillItemInfo(params?: BillItemInfoQuery) {
  return requestClient.get<{ rows: BillItemInfo[]; total: number }>(Api.list, {
    params,
  });
}

export function getBillItemInfo(billItemId: string) {
  return requestClient.get<BillItemInfo>(`${Api.root}/${billItemId}`);
}

export function addBillItemInfo(data: Partial<BillItemInfo>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

export function updateBillItemInfo(data: Partial<BillItemInfo>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

export function removeBillItemInfo(billItemIds: string[]) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${billItemIds}`);
}

export function exportBillItemInfo(data: Partial<BillItemInfoQuery>) {
  return commonExport(Api.export, data);
}
