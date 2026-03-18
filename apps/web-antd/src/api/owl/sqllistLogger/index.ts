import type { ID, IDS, PageQuery, PageResult } from '#/api/common';
import type { SqllistLogger } from './model';

import { requestClient } from '#/api/request';

enum Api {
  export = '/owl/sqllistLogger/export',
  info = '/owl/sqllistLogger',
  list = '/owl/sqllistLogger/list',
  root = '/owl/sqllistLogger',
}

/**
 * 查询SQL列执行日志分页列表
 * @param params 搜索条件
 * @returns 分页列表
 */
export function sqllistLoggerList(params?: PageQuery) {
  return requestClient.get<PageResult<SqllistLogger>>(Api.list, { params });
}

/**
 * 查询SQL列执行日志信息
 * @param listId SQL列表ID
 * @param sqlId SQL详情ID
 * @param dataDate 数据日期
 * @returns SQL列执行日志信息
 */
export function sqllistLoggerInfo(listId: ID, sqlId?: ID, dataDate?: ID) {
  let url = `${Api.info}/${listId}`;
  if (sqlId && dataDate) {
    url += `/${sqlId}/${dataDate}`;
  }
  return requestClient.get<SqllistLogger>(url);
}

/**
 * SQL列执行日志新增
 * @param data 参数
 * @returns void
 */
export function addSqllistLogger(data: Partial<SqllistLogger>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * SQL列执行日志更新
 * @param data 参数
 * @returns void
 */
export function updateSqllistLogger(data: Partial<SqllistLogger>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * SQL列执行日志删除
 * @param ids 联合主键数组，格式为 [listId, sqlId, DATADATE, listId, sqlId, DATADATE, ...]
 * @returns void
 */
export function delSqllistLogger(ids: string[]) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${ids.join(',')}`);
}

/**
 * 导出SQL列执行日志
 * @param params 查询参数
 * @returns Blob
 */
export function exportSqllistLogger(params?: PageQuery) {
  return requestClient.get<Blob>(Api.export, {
    params,
    responseType: 'blob',
  });
}