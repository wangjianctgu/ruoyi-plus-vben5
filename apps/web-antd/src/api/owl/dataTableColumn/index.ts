import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  export = '/owl/dataTableColumn/export',
  info = '/owl/dataTableColumn',
  list = '/owl/dataTableColumn/list',
  queryList = '/owl/dataTableColumn/queryList',
  root = '/owl/dataTableColumn',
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

/**
 * 查询数据表字段分页列表
 * @param params 搜索条件
 * @returns 分页列表
 */
export function listDataTableColumn(params?: PageQuery) {
  return requestClient.get<PageResult<DataTableColumn>>(Api.list, { params });
}

/**
 * 查询数据表字段列表（不分页）
 * @param params 搜索条件
 * @returns 列表
 */
export function queryDataTableColumnList(params?: PageQuery) {
  return requestClient.get<DataTableColumn[]>(Api.queryList, { params });
}

/**
 * 查询数据表字段信息
 * @param columnId 字段ID
 * @returns 数据表字段信息
 */
export function getDataTableColumn(columnId: ID) {
  return requestClient.get<DataTableColumn>(`${Api.info}/${columnId}`);
}

/**
 * 新增数据表字段
 * @param data 参数
 * @returns void
 */
export function addDataTableColumn(data: Partial<DataTableColumn>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 修改数据表字段
 * @param data 参数
 * @returns void
 */
export function updateDataTableColumn(data: Partial<DataTableColumn>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 删除数据表字段
 * @param columnIds ids
 * @returns void
 */
export function delDataTableColumn(columnIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${columnIds}`);
}

/**
 * 导出数据表字段
 * @param params 查询参数
 * @returns Blob
 */
export function exportDataTableColumn(params?: PageQuery) {
  return requestClient.get<Blob>(Api.export, {
    params,
    responseType: 'blob',
  });
}