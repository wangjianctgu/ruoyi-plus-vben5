import type { ID, IDS } from '#/api/common';

import { requestClient } from '#/api/request';
import type {
  OwlJobCalendar,
  OwlJobCalendarPageParams,
} from './model';

enum Api {
  export = '/owl/owlJobCalendar/export',
  info = '/owl/owlJobCalendar',
  list = '/owl/owlJobCalendar/list',
  root = '/owl/owlJobCalendar',
}

/**
 * 查询流程日历分页列表
 * @param params 搜索条件
 * @returns 分页列表
 */
export function owlJobCalendarList(params?: OwlJobCalendarPageParams) {
  return requestClient.get<PageResult<OwlJobCalendar>>(Api.list, {
    params,
  });
}

/**
 * 查询流程日历信息
 * @param logicId 逻辑ID
 * @returns 流程日历信息
 */
export function owlJobCalendarInfo(logicId: ID) {
  return requestClient.get<OwlJobCalendar>(`${Api.info}/${logicId}`);
}

/**
 * 流程日历新增
 * @param data 参数
 * @returns void
 */
export function addOwlJobCalendar(data: Partial<OwlJobCalendar>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 流程日历更新
 * @param data 参数
 * @returns void
 */
export function updateOwlJobCalendar(data: Partial<OwlJobCalendar>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 流程日历删除
 * @param logicIds ids
 * @returns void
 */
export function delOwlJobCalendar(logicIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${logicIds}`);
}

/**
 * 导出流程日历管理
 * @param params 查询参数
 * @returns Blob
 */
export function exportOwlJobCalendar(params?: OwlJobCalendarPageParams) {
  return requestClient.get<Blob>(Api.export, {
    params,
    responseType: 'blob',
  });
}