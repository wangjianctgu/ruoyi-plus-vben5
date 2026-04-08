import type { PageQuery } from '#/api/common';
import type { InputSkssq } from './model';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  root = '/input/taxPeriodChange',
}

/**
 * 分页查询税款所属期列表
 */
export function taxPeriodChangeList(params?: PageQuery) {
  return requestClient.get<InputSkssq[]>(`${Api.root}/list`, { params });
}

/**
 * 导出税款所属期列表
 */
export function exportTaxPeriodChange(params?: any) {
  return commonExport(`${Api.root}/export`, params ?? {});
}

/**
 * 根据ID获取税款所属期详情
 */
export function getTaxPeriodChangeDetail(id: string) {
  return requestClient.get<InputSkssq>(`${Api.root}/${id}`);
}

/**
 * 新增税款所属期
 */
export function addTaxPeriodChange(data: InputSkssq) {
  return requestClient.postWithMsg<void>(`${Api.root}`, data);
}

/**
 * 修改税款所属期
 */
export function updateTaxPeriodChange(data: InputSkssq) {
  return requestClient.putWithMsg<void>(`${Api.root}`, data);
}

/**
 * 删除税款所属期
 */
export function deleteTaxPeriodChange(ids: string[]) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${ids.join(',')}`);
}