import type { InputApiLogVo } from './model';

import type { PageQuery } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  root = '/input/api-log',
}

/**
 * 分页查询税局调用日志
 * @param params 查询参数
 */
export function apiLogList(params?: PageQuery) {
  return requestClient.get<InputApiLogVo[]>(`${Api.root}/list`, { params });
}

/**
 * 查询税局调用日志详情
 * @param id 日志ID
 */
export function apiLogDetail(id: number) {
  return requestClient.get<InputApiLogVo>(`${Api.root}/${id}`);
}
