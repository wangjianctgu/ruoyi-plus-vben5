import type { Datasource, QueryResult, TableTreeNode } from './model';

import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  datasourceList = '/system/datasource/list',
  datasourceSimpleList = '/system/datasource/datasourceList',
  datasourceDetail = '/system/datasource',
  testConnection = '/system/datasource/testDatabaseConnection',
  getUserTableTree = '/system/datasource/getUserTableTree',
  sqlQuery = '/system/datasource/sqlQuery',
  exportTableDdl = '/system/datasource/exportTableDdlSqls',
  exportSqlData = '/system/datasource/exportSqlData',
}

/**
 * 查询数据源分页列表
 * @param params 请求参数
 * @returns 列表
 */
export function datasourceList(params?: PageQuery) {
  return requestClient.get<PageResult<Datasource>>(Api.datasourceList, { params });
}

/**
 * 查询数据源简单列表（不分页）
 * @param params 请求参数
 * @returns 列表
 */
export function querySimpleDatasourceList(params?: any) {
  return requestClient.get<Datasource[]>(Api.datasourceSimpleList, { params });
}

/**
 * 数据源详情
 * @param id id
 * @returns 详情
 */
export function datasourceInfo(id: ID) {
  return requestClient.get<Datasource>(`${Api.datasourceDetail}/${id}`);
}

/**
 * 数据源新增
 * @param data 参数
 */
export function datasourceAdd(data: Partial<Datasource>) {
  return requestClient.postWithMsg<void>(Api.datasourceDetail, data);
}

/**
 * 数据源修改
 * @param data 参数
 */
export function datasourceUpdate(data: Partial<Datasource>) {
  return requestClient.putWithMsg<void>(Api.datasourceDetail, data);
}

/**
 * 数据源删除
 * @param ids id集合
 */
export function datasourceRemove(ids: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.datasourceDetail}/${ids}`);
}

/**
 * 测试数据源连接
 * @param params 连接参数
 */
export function testDatabaseConnection(params: {
  dsType: string;
  nameOrUrl: string;
  driverName: string;
  jdbcUsername: string;
  jdbcPassword: string;
}) {
  return requestClient.get<{ msg: string }>(Api.testConnection, { params });
}

/**
 * 获取用户表树
 * @param logicId 数据源逻辑ID
 * @param searchText 搜索文本
 */
export function getUserTableTree(logicId: ID, searchText?: string) {
  return requestClient.get<TableTreeNode[]>(Api.getUserTableTree, {
    params: { logicId, searchText },
  });
}

/**
 * 执行SQL查询
 * @param sql SQL语句
 * @param ssId 子系统ID
 * @param dsName 数据源名称
 * @param maxTotal 最大记录数
 */
export function sqlQuery(sql: string, ssId: string, dsName: string, maxTotal: number) {
  return requestClient.get<QueryResult>(Api.sqlQuery, {
    params: { sql, ssId, dsName, maxTotal },
  });
}

/**
 * 导出表DDL
 * @param data FormData { logicId, tableNames }
 */
export function exportTableDdl(data: FormData) {
  return requestClient.post<Blob>(Api.exportTableDdl, data, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    responseType: 'blob',
  });
}

/**
 * 导出SQL数据
 * @param sql SQL语句
 * @param logicId 数据源逻辑ID
 */
export function exportSqlData(sql: string, logicId: ID) {
  const formData = new FormData();
  formData.append('sql', sql);
  formData.append('logicId', String(logicId));
  return requestClient.post<Blob>(Api.exportSqlData, formData, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    responseType: 'blob',
  });
}