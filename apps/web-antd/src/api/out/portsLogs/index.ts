import type { PortsLogs, PortsLogsQuery } from './model';
import type { ID, IDS } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  root = '/output/portsLogs',
  list = '/output/portsLogs/list',
  export = '/output/portsLogs/export',
}

/**
 * 查询接口日志列表
 * @param params 参数
 * @returns PortsLogs[]
 */
export function portsLogsList(params?: PortsLogsQuery) {
  return requestClient.get<PortsLogs[]>(Api.list, { params });
}

/**
 * 查询接口日志详细
 * @param plId 日志ID
 * @returns 接口日志
 */
export function portsLogsDetail(plId: ID) {
  return requestClient.get<PortsLogs>(`${Api.root}/${plId}`);
}

/**
 * 新增接口日志
 * @param data 参数
 * @returns void
 */
export function portsLogsAdd(data: Partial<PortsLogs>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 修改接口日志
 * @param data 参数
 * @returns void
 */
export function portsLogsUpdate(data: Partial<PortsLogs>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 删除接口日志
 * @param plIds 日志ID数组
 * @returns void
 */
export function portsLogsRemove(plIds: string[]) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${plIds}`);
}

/**
 * 导出接口日志
 * @param data 请求参数
 * @returns blob
 */
export function portsLogsExport(data: Partial<PortsLogs>) {
  return commonExport(Api.export, data);
}