import type { Dept } from './model';

import type { ID } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  deptList = '/system/dept/list',
  deptNodeInfo = '/system/dept/list/exclude',
  deptIncludeInfo = '/system/dept/list/include',
  lpInstList = '/system/dept/lpInstList',
  root = '/system/dept',
}

/**
 * 部门列表
 * @returns list
 */
export function deptList(params?: {
  deptCategory?: string;
  deptName?: string;
  deptNo?: string;
  status?: string;
}) {
  return requestClient.get<Dept[]>(Api.deptList, { params });
}

/**
 * 查询部门列表（排除节点）
 * @param deptId 部门ID
 * @returns void
 */
export function deptNodeList(deptId: ID) {
  return requestClient.get<Dept[]>(`${Api.deptNodeInfo}/${deptId}`);
}

/**
 * 查询部门列表（包含节点及其子节点）
 * @param deptId 部门ID
 * @returns 部门列表
 */
export function deptIncludeList(deptId: ID) {
  return requestClient.get<Dept[]>(`${Api.deptIncludeInfo}/${deptId}`);
}

/**
 * 部门详情
 * @param deptId 部门id
 * @returns 部门信息
 */
export function deptInfo(deptId: ID) {
  return requestClient.get<Dept>(`${Api.root}/${deptId}`);
}

/**
 * 部门新增
 * @param data 参数
 */
export function deptAdd(data: Partial<Dept>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 部门更新
 * @param data 参数
 */
export function deptUpdate(data: Partial<Dept>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 注意这里只允许单删除
 * @param deptId ID
 * @returns void
 */
export function deptRemove(deptId: ID) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${deptId}`);
}

/**
 * 查询法人机构列表
 * @returns list
 */
export function lpInstList() {
  return requestClient.get<Dept[]>(Api.lpInstList);
}

/**
 * 查询法人机构下拉树结构
 * @param params
 * @returns tree data
 */
export function lpInstTree(params?: { deptId?: number | string }) {
  return requestClient.get<any[]>('/system/dept/lpInstTree', { params });
}

/**
 * 查询机构部门详细+扩展详情
 * @param deptId
 * @returns dept with extension
 */
export function getInstDeptExt(deptId: number | string) {
  return requestClient.get<any>(`/system/dept/instDeptExt/${deptId}`);
}

/**
 * 查询机构扩展信息详细
 * @param instId
 * @returns inst extension
 */
export function getSysInstExt(instId: number | string) {
  return requestClient.get<any>(`/system/sysInstExt/${instId}`);
}
