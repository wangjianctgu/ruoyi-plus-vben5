import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  export = '/owl/dataVerifyPattern/export',
  info = '/owl/dataVerifyPattern',
  list = '/owl/dataVerifyPattern/list',
  queryList = '/owl/dataVerifyPattern/queryList',
  root = '/owl/dataVerifyPattern',
}

export interface DataVerifyPattern {
  verifyPatternId?: string;
  verifyPatternNo?: string;
  verifyPatternName?: string;
  verifyPattern?: string;
  verifyPatternMessage?: string;
  sort?: number;
  remark?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

/**
 * 查询数据校验正则管理分页列表
 * @param params 搜索条件
 * @returns 分页列表
 */
export function listDataVerifyPattern(params?: PageQuery) {
  return requestClient.get<PageResult<DataVerifyPattern>>(Api.list, { params });
}

/**
 * 查询数据校验正则管理列表（不分页）
 * @param params 搜索条件
 * @returns 列表
 */
export function queryDataVerifyPatternList(params?: PageQuery) {
  return requestClient.get<DataVerifyPattern[]>(Api.queryList, { params });
}

/**
 * 查询数据校验正则管理信息
 * @param verifyPatternId 正则ID
 * @returns 数据校验正则管理信息
 */
export function getDataVerifyPattern(verifyPatternId: ID) {
  return requestClient.get<DataVerifyPattern>(`${Api.info}/${verifyPatternId}`);
}

/**
 * 新增数据校验正则管理
 * @param data 参数
 * @returns void
 */
export function addDataVerifyPattern(data: Partial<DataVerifyPattern>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 修改数据校验正则管理
 * @param data 参数
 * @returns void
 */
export function updateDataVerifyPattern(data: Partial<DataVerifyPattern>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 删除数据校验正则管理
 * @param verifyPatternIds ids
 * @returns void
 */
export function delDataVerifyPattern(verifyPatternIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${verifyPatternIds}`);
}

/**
 * 导出数据校验正则管理
 * @param params 查询参数
 * @returns Blob
 */
export function exportDataVerifyPattern(params?: PageQuery) {
  return requestClient.get<Blob>(Api.export, {
    params,
    responseType: 'blob',
  });
}