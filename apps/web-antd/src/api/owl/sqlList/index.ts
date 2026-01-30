import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  export = '/owl/sqlList/export',
  info = '/owl/sqlList',
  list = '/owl/sqlList/list',
  root = '/owl/sqlList',
}

export interface SqlList {
  listId?: string;
  listName?: string;
  listDesc?: string;
  remark?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

/**
 * 查询SQL列分页列表
 * @param params 搜索条件
 * @returns 分页列表
 */
export function sqlListList(params?: PageQuery) {
  return requestClient.get<PageResult<SqlList>>(Api.list, { params });
}

/**
 * 查询SQL列信息
 * @param listId SQL列表id
 * @returns SQL列信息
 */
export function sqlListInfo(listId: ID) {
  return requestClient.get<SqlList>(`${Api.info}/${listId}`);
}

/**
 * SQL列新增
 * @param data 参数
 * @returns void
 */
export function addSqlList(data: Partial<SqlList>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * SQL列更新
 * @param data 参数
 * @returns void
 */
export function updateSqlList(data: Partial<SqlList>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * SQL列删除
 * @param listIds ids
 * @returns void
 */
export function delSqlList(listIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${listIds}`);
}

/**
 * 导出SQL列管理
 * @param params 查询参数
 * @returns Blob
 */
export function exportSqlList(params?: PageQuery) {
  return requestClient.get<Blob>(Api.export, {
    params,
    responseType: 'blob',
  });
}