//销售方:带税号的机构
import type { Saler } from './model';
//类型 number | string
import type { ID } from '#/api/common';
//请求客户端
import { requestClient } from '#/api/request';

enum Api {
  salerList = '/output/saler/list',
  root = '/output/saler',
}

/**
 * 部门列表
 * @returns list
 */
export function salerList(params?: {
  deptCategory?: string;
  deptName?: string;
  deptNo?: string;
  status?: string;
}) {
  return requestClient.get<Saler[]>(Api.salerList, { params });
}


/**
 * 部门详情
 * @param deptId 部门id
 * @returns 部门信息
 */
export function salerInfo(deptId: ID) {
  return requestClient.get<Saler>(`${Api.root}/${deptId}`);
}

