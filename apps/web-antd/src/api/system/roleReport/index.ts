import type { ID } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  batch = '/system/roleReport/batch',
  deleteAll = '/system/roleReport/all',
  list = '/system/roleReport/list',
  listByRoleId = '/system/roleReport/listByRoleId',
  root = '/system/roleReport',
}

/**
 * 查询角色和报表关联列表
 * @param params 查询参数
 * @returns 角色和报表关联列表
 */
export function roleReportList(params?: {
  pageNum?: number;
  pageSize?: number;
  reportId?: string;
  roleId?: ID;
}) {
  return requestClient.get(Api.list, { params });
}

/**
 * 根据角色ID查询已分配的报表权限列表
 * @param roleId 角色ID
 * @returns 已分配的报表权限列表
 */
export function listRoleReportByRoleId(roleId: ID) {
  return requestClient.get(Api.listByRoleId, {
    params: { roleId },
  });
}

/**
 * 批量新增角色和报表关联
 * @param data 角色和报表关联数据
 * @returns void
 */
export function batchAddRoleReport(
  data: {
    reportId: string;
    roleId: number;
  }[],
) {
  return requestClient.postWithMsg(Api.batch, data);
}

/**
 * 新增角色和报表关联
 * @param data 角色和报表关联数据
 * @returns void
 */
export function roleReportAdd(data: { reportId: string; roleId: number }) {
  return requestClient.postWithMsg(Api.root, data);
}

/**
 * 修改角色和报表关联
 * @param data 角色和报表关联数据
 * @returns void
 */
export function roleReportUpdate(data: { reportId: string; roleId: number }) {
  return requestClient.putWithMsg(Api.root, data);
}

/**
 * 删除角色和报表关联
 * @param roleId 角色ID
 * @returns void
 */
export function roleReportRemove(roleId: ID) {
  return requestClient.deleteWithMsg(`${Api.root}/${roleId}`);
}

/**
 * 删除角色的所有报表权限
 * @param roleId 角色ID
 * @returns void
 */
export function deleteAllRoleReport(roleId: ID) {
  return requestClient.deleteWithMsg(`${Api.deleteAll}/${roleId}`);
}
