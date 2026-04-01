import type { PageQuery } from '#/api/common';
import type { CreateCollectTaskBo } from '#/api/input/collectTask/model';
import { requestClient } from '#/api/request';

enum Api {
  root = '/input/withhold/payment',
}

/**
 * 分页查询代扣代缴台账
 */
export function withholdPaymentList(params?: PageQuery) {
  return requestClient.get<any[]>(`${Api.root}/list`, { params });
}

/**
 * 创建代扣代缴归集任务
 */
export function withholdPaymentCollect(data: CreateCollectTaskBo) {
  return requestClient.postWithMsg<any>(`${Api.root}/collect`, data);
}

/**
 * 其他业务动作（勾选、入账等）
 */
export function withholdPaymentCheck(data: any) {
  return requestClient.postWithMsg<void>(`${Api.root}/check`, data);
}

export function withholdPaymentAccount(data: any) {
  return requestClient.postWithMsg<void>(`${Api.root}/account`, data);
}
