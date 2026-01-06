import type { SummaryType } from './model';

import { requestClient } from '#/api/request';

enum Api {
  listAll = '/system/summaryType/listAll',
}

/**
 * 查询所有汇总类型列表
 */
export function listAllSummaryType() {
  return requestClient.get<SummaryType[]>(Api.listAll);
}
