import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  export = '/owl/dataVerifySql/export',
  info = '/owl/dataVerifySql',
  list = '/owl/dataVerifySql/list',
  queryList = '/owl/dataVerifySql/queryList',
  root = '/owl/dataVerifySql',
}

export interface DataVerifySql {
  verifySqlId?: string;
  verifySqlNo?: string;
  verifySqlName?: string;
  verifySql?: string;
  verifySqlMessage?: string;
  verifySqlType?: string;
  ifVerifyParams?: string;
  sort?: number;
  remark?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

/**
 * 查询数据校验SQL规则分页列表
 * @param params 搜索条件
 * @returns 分页列表
 */
export function listDataVerifySql(params?: PageQuery) {
  return requestClient.get<PageResult<DataVerifySql>>(Api.list, { params });
}

/**
 * 查询数据校验SQL规则列表（不分页）
 * @param params 搜索条件
 * @returns 列表
 */
export function queryDataVerifySqlList(params?: PageQuery) {
  return requestClient.get<DataVerifySql[]>(Api.queryList, { params });
}

/**
 * 查询数据校验SQL规则信息
 * @param verifySqlId SQL规则ID
 * @returns 数据校验SQL规则信息
 */
export function getDataVerifySql(verifySqlId: ID) {
  return requestClient.get<DataVerifySql>(`${Api.info}/${verifySqlId}`);
}

/**
 * 新增数据校验SQL规则
 * @param data 参数
 * @returns void
 */
export function addDataVerifySql(data: Partial<DataVerifySql>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 修改数据校验SQL规则
 * @param data 参数
 * @returns void
 */
export function updateDataVerifySql(data: Partial<DataVerifySql>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 删除数据校验SQL规则
 * @param verifySqlIds ids
 * @returns void
 */
export function delDataVerifySql(verifySqlIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${verifySqlIds}`);
}

/**
 * 导出数据校验SQL规则
 * @param params 查询参数
 * @returns Blob
 */
export function exportDataVerifySql(params?: PageQuery) {
  return requestClient.get<Blob>(Api.export, {
    params,
    responseType: 'blob',
  });
}