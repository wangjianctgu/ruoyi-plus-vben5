import type { ID } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  details = '/owl/sqlDetails',
  byListId = '/owl/sqlDetails/list',
  root = '/owl/sqlDetails',
}

export interface SqlDetails {
  sqlId?: string;
  listId?: string;
  sqlContent?: string;
  sort?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

/**
 * 根据SQL列表ID查询SQL详情列表
 * @param listId SQL列表id
 * @returns SQL详情列表
 */
export function getSqlDetailsByListId(listId: string) {
  return requestClient.get<SqlDetails[]>(`${Api.details}/listId/${listId}`);
}

/**
 * 查询SQL详情信息
 * @param sqlId SQL详情id
 * @returns SQL详情信息
 */
export function sqlDetailsInfo(sqlId: ID) {
  return requestClient.get<SqlDetails>(`${Api.details}/${sqlId}`);
}

/**
 * SQL详情新增
 * @param data 参数
 * @returns void
 */
export function addSqlDetails(data: Partial<SqlDetails>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * SQL详情更新
 * @param data 参数
 * @returns void
 */
export function updateSqlDetails(data: Partial<SqlDetails>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * SQL详情删除
 * @param sqlId id
 * @returns void
 */
export function delSqlDetails(sqlId: ID) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${sqlId}`);
}