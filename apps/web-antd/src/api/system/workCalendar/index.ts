import { requestClient } from '#/api/request';

enum Api {
  list = '/system/workCalendar/list',
}

/**
 * 查询工作日历列表
 */
export function listSysWorkCalendar(params?: any) {
  return requestClient.get(Api.list, { params });
}
