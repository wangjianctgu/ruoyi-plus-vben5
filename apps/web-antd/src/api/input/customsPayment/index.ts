import type { PageQuery } from '#/api/common';
import type { CreateCollectTaskBo } from '#/api/input/collectTask/model';
import { requestClient } from '#/api/request';

enum Api {
  root = '/input/customs/payment',
}

/**
 * 分页查询海关缴款书台账
 */
export function customsPaymentList(params?: PageQuery) {
  return requestClient.get<any[]>(`${Api.root}/list`, { params });
}

/**
 * 创建海关缴款书归集任务
 */
export function customsPaymentCollect(data: CreateCollectTaskBo) {
  return requestClient.postWithMsg<any>(`${Api.root}/collect`, data);
}

/**
 * 其他业务动作（勾选、入账等）
 */
export function customsPaymentCheck(data: any) {
  return requestClient.postWithMsg<void>(`${Api.root}/check`, data);
}

export function customsPaymentAccount(data: any) {
  return requestClient.postWithMsg<void>(`${Api.root}/account`, data);
}
