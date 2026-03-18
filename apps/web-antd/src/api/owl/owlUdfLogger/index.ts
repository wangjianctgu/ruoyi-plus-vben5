import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  export = '/owl/owlUdfLogger/export',
  info = '/owl/owlUdfLogger',
  list = '/owl/owlUdfLogger/list',
  root = '/owl/owlUdfLogger',
}

export interface OwlUdfLogger {
  jobId?: string;
  taskId?: string;
  dataDate?: string;
  runStatus?: string;
  runTime?: string;
  errorNum?: string;
  errorMsg?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

/**
 * 查询ETL过程日志分页列表
 * @param params 搜索条件
 * @returns 分页列表
 */
export function listOwlUdfLogger(params?: PageQuery) {
  return requestClient.get<PageResult<OwlUdfLogger>>(Api.list, { params });
}

/**
 * 查询ETL过程日志信息
 * @param taskId 日志id
 * @returns 日志信息
 */
export function getOwlUdfLogger(taskId: ID) {
  return requestClient.get<OwlUdfLogger>(`${Api.info}/${taskId}`);
}

/**
 * 新增ETL过程日志
 * @param data 数据
 * @returns void
 */
export function addOwlUdfLogger(data: OwlUdfLogger) {
  return requestClient.post<void>(Api.root, data);
}

/**
 * 修改ETL过程日志
 * @param data 数据
 * @returns void
 */
export function updateOwlUdfLogger(data: OwlUdfLogger) {
  return requestClient.put<void>(Api.root, data);
}

/**
 * 删除ETL过程日志
 * @param taskIds ids
 * @returns void
 */
export function delOwlUdfLogger(taskIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${taskIds}`);
}

/**
 * 导出ETL过程日志
 * @param params 查询参数
 * @returns Blob
 */
export function exportOwlUdfLogger(params?: PageQuery) {
  return requestClient.get<Blob>(Api.export, {
    params,
    responseType: 'blob',
  });
}