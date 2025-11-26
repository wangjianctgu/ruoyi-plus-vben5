import type { SysSubSystem, SysSubSystemQuery } from './model';

import type { ID, IDS } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  root = '/system/sysSubSystem',
  subSystemList = '/system/sysSubSystem/list',
  subSystemTreeSelect = '/system/sysSubSystem/treeselect',
}

/**
 * 子系统列表
 * @param params 参数
 * @returns 列表
 */
export function subSystemList(params?: SysSubSystemQuery) {
  return requestClient.get<SysSubSystem[]>(Api.subSystemList, { params });
}

/**
 * 子系统详情
 * @param subId 子系统id
 * @returns 子系统详情
 */
export function subSystemInfo(subId: ID) {
  return requestClient.get<SysSubSystem>(`${Api.root}/${subId}`);
}

/**
 * 子系统新增
 * @param data 参数
 */
export function subSystemAdd(data: Partial<SysSubSystem>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 子系统更新
 * @param data 参数
 */
export function subSystemUpdate(data: Partial<SysSubSystem>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 子系统删除
 * @param subIds ids
 */
export function subSystemRemove(subIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${subIds}`);
}

/**
 * 下拉框使用  返回所有的子系统
 * @returns []
 */
export function subSystemTreeSelect() {
  return requestClient.get<SysSubSystem[]>(Api.subSystemTreeSelect);
}
