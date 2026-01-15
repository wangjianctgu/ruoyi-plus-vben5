import type { ID, IDS } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  root = '/system/roleTask',
  list = '/system/roleTask/list',
  listByRoleId = '/system/roleTask/listByRoleId',
  batch = '/system/roleTask/batch',
}

/**
 * 查询角色和定时任务关联列表
 * @param params 查询参数
 * @returns 角色和定时任务关联列表
 */
export function roleTaskList(params?: {
  roleId?: ID;
  taskId?: string;
  pageNum?: number;
  pageSize?: number;
}) {
  return requestClient.get(Api.list, { params });
}

/**
 * 根据角色ID查询已分配的定时任务权限列表
 * @param roleId 角色ID
 * @returns 已分配的定时任务权限列表
 */
export function listRoleTaskByRoleId(roleId: ID) {
  return requestClient.get(Api.listByRoleId, {
    params: { roleId },
  });
}

/**
 * 批量新增角色和定时任务关联
 * @param data 角色和定时任务关联数据
 * @returns void
 */
export function batchAddRoleTask(data: {
  roleId: number;
  taskId: string;
}[]) {
  return requestClient.postWithMsg(Api.batch, data);
}

/**
 * 新增角色和定时任务关联
 * @param data 角色和定时任务关联数据
 * @returns void
 */
export function roleTaskAdd(data: {
  roleId: number;
  taskId: string;
}) {
  return requestClient.postWithMsg(Api.root, data);
}

/**
 * 修改角色和定时任务关联
 * @param data 角色和定时任务关联数据
 * @returns void
 */
export function roleTaskUpdate(data: {
  roleId: number;
  taskId: string;
}) {
  return requestClient.putWithMsg(Api.root, data);
}

/**
 * 删除角色和定时任务关联
 * @param roleId 角色ID
 * @returns void
 */
export function roleTaskRemove(roleId: ID) {
  return requestClient.deleteWithMsg(`${Api.root}/${roleId}`);
}