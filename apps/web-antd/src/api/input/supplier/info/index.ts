import type { InputSuppliers } from './model';

import type { ID, IDS, PageQuery } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  suppliersExport = '/input/suppliers/export',
  suppliersList = '/input/suppliers/list',
  root = '/input/suppliers',
}

/**
 * 查询供应商信息列表
 * @param params 查询参数
 * @returns InputSuppliers[]
 */
export function suppliersList(params?: PageQuery) {
  return requestClient.get<InputSuppliers[]>(Api.suppliersList, { params });
}

/**
 * 导出供应商信息
 * @param data 请求参数
 * @returns blob
 */
export function suppliersExport(data: Partial<InputSuppliers>) {
  return commonExport(Api.suppliersExport, data);
}

/**
 * 查询供应商信息详细信息
 * @param id 主键
 * @returns InputSuppliers
 */
export function suppliersInfo(id: ID) {
  return requestClient.get<InputSuppliers>(`${Api.root}/${id}`);
}

/**
 * 新增供应商信息
 * @param data 参数
 * @returns void
 */
export function suppliersAdd(data: Partial<InputSuppliers>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 修改供应商信息
 * @param data 参数
 * @returns void
 */
export function suppliersUpdate(data: Partial<InputSuppliers>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 删除供应商信息
 * @param ids 主键串
 * @returns void
 */
export function suppliersRemove(ids: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${ids}`);
}