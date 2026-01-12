import type { SysWorkDays } from './model';

import type { ID, IDS, PageQuery, PageResult } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  root = '/system/workDays',
  workDaysAllList = '/system/workDays/allList',
  workDaysExport = '/system/workDays/export',
  workDaysList = '/system/workDays/list',
}

/**
 * 工作日分页列表
 * @param params 请求参数
 * @returns 列表
 */
export function workDaysList(params?: PageQuery) {
  return requestClient.get<PageResult<SysWorkDays>>(Api.workDaysList, {
    params,
  });
}

/**
 * 根据日历ID查询所有工作日列表
 * @param swcId 日历ID
 * @returns 列表
 */
export function workDaysAllList(swcId: ID) {
  return requestClient.get<SysWorkDays[]>(`${Api.workDaysAllList}/${swcId}`);
}

/**
 * 获取工作日详细信息
 * @param swdId 主键
 * @returns 详情
 */
export function workDaysInfo(swdId: ID) {
  return requestClient.get<SysWorkDays>(`${Api.root}/${swdId}`);
}

/**
 * 导出
 * @param data 参数
 */
export function workDaysExport(data: Partial<SysWorkDays>) {
  return commonExport(Api.workDaysExport, data);
}

/**
 * 更新工作日
 * @param data 参数
 */
export function workDaysUpdate(data: Partial<SysWorkDays>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 新增工作日
 * @param data 参数
 */
export function workDaysAdd(data: Partial<SysWorkDays>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 删除工作日
 * @param swdIds ids
 */
export function workDaysRemove(swdIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${swdIds}`);
}
