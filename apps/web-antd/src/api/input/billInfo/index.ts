import type { PageQuery } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  root = '/input/billinfo',
}

/**
 * 分页查询发票综合查询台账
 */
export function billInfoList(params?: PageQuery) {
  return requestClient.get<any[]>(`${Api.root}/list`, { params });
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
  return requestClient.get<any>(`${Api.root}/${id}`);
}
