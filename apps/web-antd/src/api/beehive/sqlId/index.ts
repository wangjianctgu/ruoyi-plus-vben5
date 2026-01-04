import type { SqlId, SqlIdQuery } from './model';

import type { ID } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  export = '/beehive/sqlId/export',
  root = '/beehive/sqlId',
  sqlIdList = '/beehive/sqlId/list',
}

/**
 * 查询SQL编号列表
 * @param params 查询参数
 * @returns list
 */
export function listSqlId(params?: SqlIdQuery) {
  return requestClient.get(Api.sqlIdList, { params });
}

/**
 * 查询SQL编号详细
 * @param sqlId SQL_ID
 * @returns 详细信息
 */
export function getSqlId(sqlId: ID) {
  return requestClient.get<SqlId>(`${Api.root}/${sqlId}`);
}

/**
 * 新增SQL编号
 * @param data 参数
 */
export function addSqlId(data: Partial<SqlId>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 修改SQL编号
 * @param data 参数
 */
export function updateSqlId(data: Partial<SqlId>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 删除SQL编号
 * @param sqlId SQL_ID
 * @returns void
 */
export function delSqlId(sqlId: ID | ID[]) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${sqlId}`);
}

/**
 * 导出SQL编号
 * @param params 查询参数
 * @returns blob
 */
export function exportSqlId(params?: SqlIdQuery) {
  return commonExport(Api.export, params ?? {});
}
