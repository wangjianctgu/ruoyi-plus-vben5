import type { SysWorkCalendar } from './model';

import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  root = '/system/workCalendar',
  workCalendarCheckExist = '/system/workCalendar/checkCalendarInfoEsxist',
  workCalendarExport = '/system/workCalendar/export',
  workCalendarList = '/system/workCalendar/list',
  workCalendarListAll = '/system/workCalendar/listAll',
}

/**
 * 工作日历分页列表
 * @param params 请求参数
 * @returns 列表
 */
export function workCalendarList(params?: PageQuery) {
  return requestClient.get<PageResult<SysWorkCalendar>>(Api.workCalendarList, {
    params,
  });
}

/**
 * 工作日历所有列表
 * @returns 列表
 */
export function workCalendarListAll() {
  return requestClient.get<SysWorkCalendar[]>(Api.workCalendarListAll);
}

/**
 * 获取工作日历详细信息
 * @param swcId 主键
 * @returns 详情
 */
export function workCalendarInfo(swcId: ID) {
  return requestClient.get<SysWorkCalendar>(`${Api.root}/${swcId}`);
}

/**
 * 导出
 * @param data 参数
 */
export function workCalendarExport(data: Partial<SysWorkCalendar>) {
  return commonExport(Api.workCalendarExport, data);
}

/**
 * 检查日历信息是否存在
 * @param data 参数
 * @returns 是否存在
 */
export function workCalendarCheckExist(data: Partial<SysWorkCalendar>) {
  return requestClient.put<boolean>(Api.workCalendarCheckExist, data);
}

/**
 * 更新工作日历
 * @param data 参数
 */
export function workCalendarUpdate(data: Partial<SysWorkCalendar>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 新增工作日历
 * @param data 参数
 */
export function workCalendarAdd(data: Partial<SysWorkCalendar>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 删除工作日历
 * @param swcIds ids
 */
export function workCalendarRemove(swcIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${swcIds}`);
}
