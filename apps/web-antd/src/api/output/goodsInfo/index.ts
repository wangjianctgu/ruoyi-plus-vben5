import type { Good, GoodAuthDept } from './model';
import type { DeptTree } from '../../system/user/model';
import type { ID, IDS, PageQuery } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  goodExport = '/output/goodsInfo/export',
  goodList = '/output/goodsInfo/list',
  root = '/output/goodsInfo',
  authDept = '/output/goodsInfo/authDept',
}

/**
 * 获取销方商品列表
 * @param params 参数
 * @returns Good[]
 */
export function goodList(params?: PageQuery) {
  return requestClient.get<Good[]>(Api.goodList, { params });
}

/**
 * 导出销方商品信息
 * @param data 请求参数
 * @returns blob
 */
export function goodExport(data: Partial<Good>) {
  return commonExport(Api.goodExport, data);
}

/**
 * 查询销方商品信息
 * @param goodId id
 * @returns 销方商品信息
 */
export function goodInfo(goodId: ID) {
  return requestClient.get<Good>(`${Api.root}/${goodId}`);
}

/**
 * 销方商品新增
 * @param data 参数
 * @returns void
 */
export function goodAdd(data: Partial<Good>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 销方商品更新
 * @param data 参数
 * @returns void
 */
export function goodUpdate(data: Partial<Good>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 销方商品删除
 * @param goodIds ids
 * @returns void
 */
export function goodRemove(goodIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${goodIds}`);
}

/**
 * 销方商品左边机构
 * @returns void
 */
export function goodDeptTreeSelect() {
  return requestClient.get<DeptTree[]>('/output/goodsInfo/deptTree');
}

/**
 * 销方商品左边机构
 * @returns void
 */
export function goodsInfoAuthDept(goodId: ID) {
  return requestClient.get<Object>(`${Api.authDept}/${goodId}`);
}

/**
 * 商品分配给销方机构部门
 * @returns void
 */
export function insertAuthDept(data: Partial<GoodAuthDept>) {
  return requestClient.putWithMsg<void>(`${Api.authDept}`, data);
}
