import type { PageQuery } from '#/api/common';
import type {
  InputBillAccountBo,
  InputBillInfo,
} from '#/api/input/billInfo/model';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  account = '/input/bill/account',
  root = '/input/billinfo',
}

/**
 * 分页查询发票综合查询台账
 */
export function billInfoList(params?: PageQuery) {
  return requestClient.get<InputBillInfo[]>(`${Api.root}/list`, { params });
}

/**
 * 导出发票综合查询列表
 */
export function exportBillInfo(params?: any) {
  return commonExport(`${Api.root}/export`, params ?? {});
}

/**
 * 根据id获取发票详情
 */
export function getBillInfoDetail(id: string) {
  return requestClient.get<InputBillInfo>(`${Api.root}/${id}`);
}

/**
 * 发票入账/撤销入账
 */
export function billInfoAccount(data: InputBillAccountBo) {
  return requestClient.postWithMsg<void>(Api.account, data);
}
