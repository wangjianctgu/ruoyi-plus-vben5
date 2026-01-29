import type { ID } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  batch = '/system/roleTaskTemplate/batch',
  deleteAll = '/system/roleTaskTemplate/all',
  list = '/system/roleTaskTemplate/list',
  listByRoleId = '/system/roleTaskTemplate/listByRoleId',
  root = '/system/roleTaskTemplate',
}

/**
 * 查询角色和任务模板关联列表
 * @param params 查询参数
 * @returns 角色和任务模板关联列表
 */
export function roleTaskTemplateList(params?: {
  pageNum?: number;
  pageSize?: number;
  roleId?: ID;
  taskTemplateId?: string;
}) {
  return requestClient.get(Api.list, { params });
}

/**
 * 根据角色ID查询已分配的任务模板权限列表
 * @param roleId 角色ID
 * @returns 已分配的任务模板权限列表
 */
export function listRoleTaskTemplateByRoleId(roleId: ID) {
  return requestClient.get(Api.listByRoleId, {
    params: { roleId },
  });
}

/**
 * 批量新增角色和任务模板关联
 * @param data 角色和任务模板关联数据
 * @returns void
 */
export function batchAddRoleTaskTemplate(
  data: {
    roleId: number;
    taskTemplateId: string;
  }[],
) {
  return requestClient.postWithMsg(Api.batch, data);
}

/**
 * 新增角色和任务模板关联
 * @param data 角色和任务模板关联数据
 * @returns void
 */
export function roleTaskTemplateAdd(data: { roleId: number; taskTemplateId: string }) {
  return requestClient.postWithMsg(Api.root, data);
}

/**
 * 修改角色和任务模板关联
 * @param data 角色和任务模板关联数据
 * @returns void
 */
export function roleTaskTemplateUpdate(data: { roleId: number; taskTemplateId: string }) {
  return requestClient.putWithMsg(Api.root, data);
}

/**
 * 删除角色和任务模板关联
 * @param roleId 角色ID
 * @returns void
 */
export function roleTaskTemplateRemove(roleId: ID) {
  return requestClient.deleteWithMsg(`${Api.root}/${roleId}`);
}

/**
 * 删除角色的所有任务模板权限
 * @param roleId 角色ID
 * @returns void
 */
export function deleteAllRoleTaskTemplate(roleId: ID) {
  return requestClient.deleteWithMsg(`${Api.deleteAll}/${roleId}`);
}