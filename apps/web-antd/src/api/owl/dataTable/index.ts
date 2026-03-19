import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { ContentTypeEnum } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  dbList = '/owl/dataTable/db/list',
  export = '/owl/dataTable/export',
  importTable = '/owl/dataTable/importTable',
  info = '/owl/dataTable',
  list = '/owl/dataTable/list',
  queryList = '/owl/dataTable/queryList',
  root = '/owl/dataTable',
  dataSourceNames = '/tool/gen/getDataNames',
}

export interface DataTableColumn {
  columnId?: string;
  tableId?: string;
  fieldName?: string;
  fieldDes?: string;
  fieldType?: string;
  javaField?: string;
  javaType?: string;
  sort?: number;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

export interface DataTable {
  tableId?: string;
  tableName?: string;
  tableDes?: string;
  className?: string;
  sort?: number;
  dataTableColumnList?: DataTableColumn[];
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

/**
 * 查询数据表管理分页列表
 * @param params 搜索条件
 * @returns 分页列表
 */
export function listDataTable(params?: PageQuery) {
  return requestClient.get<PageResult<DataTable>>(Api.list, { params });
}

/**
 * 查询数据表管理列表（不分页）
 * @param params 搜索条件
 * @returns 列表
 */
export function queryDataTableList(params?: PageQuery) {
  return requestClient.get<DataTable[]>(Api.queryList, { params });
}

/**
 * 查询数据表管理信息
 * @param tableId 表ID
 * @returns 数据表管理信息
 */
export function getDataTable(tableId: ID) {
  return requestClient.get<DataTable>(`${Api.info}/${tableId}`);
}

/**
 * 新增数据表管理
 * @param data 参数
 * @returns void
 */
export function addDataTable(data: Partial<DataTable>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 修改数据表管理
 * @param data 参数
 * @returns void
 */
export function updateDataTable(data: Partial<DataTable>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 删除数据表管理
 * @param tableIds ids
 * @returns void
 */
export function delDataTable(tableIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${tableIds}`);
}

/**
 * 导入表
 * @param tables 表名列表（逗号分隔）
 * @param dataName 数据源名称
 * @returns void
 */
export function importTable(tables: string, dataName: string) {
  return requestClient.postWithMsg<void>(
    Api.importTable,
    { dataName, tables },
    {
      headers: { 'Content-Type': ContentTypeEnum.FORM_URLENCODED },
    },
  );
}

/**
 * 获取数据源名称列表
 * @returns 数据源名称列表
 */
export function getDataSourceNames() {
  return requestClient.get<string[]>(Api.dataSourceNames);
}

/**
 * 查询数据库表列表（包含所有表，不排除gen_table）
 * @param params 搜索条件
 * @returns 分页列表
 */
export function listAllDbTable(params?: PageQuery) {
  return requestClient.get<PageResult<DataTable>>(Api.dbList, { params });
}

/**
 * 导出数据表管理
 * @param params 查询参数
 * @returns Blob
 */
export function exportDataTable(params?: PageQuery) {
  return requestClient.get<Blob>(Api.export, {
    params,
    responseType: 'blob',
  });
}