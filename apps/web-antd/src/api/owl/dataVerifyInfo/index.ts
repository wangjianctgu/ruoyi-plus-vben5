import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  export = '/owl/dataVerifyInfo/export',
  info = '/owl/dataVerifyInfo',
  list = '/owl/dataVerifyInfo/list',
  root = '/owl/dataVerifyInfo',
}

export interface DataVerifyInfo {
  templateId?: string;
  dataDate?: string;
  instId?: string;
  userId?: string;
  dataKey?: string;
  errorInfo?: string;
  columnId?: string;
  dataTable?: string;
  pkValue?: string;
  ruleImpId?: string;
  errColVal?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

/**
 * 查询数据校验信息分页列表
 * @param params 搜索条件
 * @returns 分页列表
 */
export function listDataVerifyInfo(params?: PageQuery) {
  return requestClient.get<PageResult<DataVerifyInfo>>(Api.list, { params });
}

/**
 * 查询数据校验信息
 * @param pkValue 主键值
 * @returns 数据校验信息
 */
export function getDataVerifyInfo(pkValue: ID) {
  return requestClient.get<DataVerifyInfo>(`${Api.info}/${pkValue}`);
}

/**
 * 新增数据校验信息
 * @param data 参数
 * @returns void
 */
export function addDataVerifyInfo(data: Partial<DataVerifyInfo>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 修改数据校验信息
 * @param data 参数
 * @returns void
 */
export function updateDataVerifyInfo(data: Partial<DataVerifyInfo>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 删除数据校验信息
 * @param pkValues 主键值
 * @returns void
 */
export function delDataVerifyInfo(pkValues: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${pkValues}`);
}

/**
 * 导出数据校验信息
 * @param params 查询参数
 * @returns Blob
 */
export function exportDataVerifyInfo(params?: PageQuery) {
  return requestClient.get<Blob>(Api.export, {
    params,
    responseType: 'blob',
  });
}