import type {
  QuotaManagement,
  QuotaManagementQuery,
  LoginDpptParams,
  GetFaceImgParams,
  GetFaceStateParams,
  QuotaUpdateParams,
} from './model';
import type { ID, IDS } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  root = '/output/quotaManagement',
  list = '/output/quotaManagement/list',
  export = '/output/quotaManagement/export',
  sendSms = '/output/quotaManagement/sendSms',
  loginDppt = '/output/quotaManagement/loginDppt',
  getFaceImg = '/output/quotaManagement/getFaceImg',
  getFaceState = '/output/quotaManagement/getFaceState',
  quotaUpdate = '/output/quotaManagement/quotaUpdate',
}

/**
 * 查询数电发票额度信息列表
 * @param params 参数
 * @returns QuotaManagement[]
 */
export function quotaManagementList(params?: QuotaManagementQuery) {
  return requestClient.get<QuotaManagement[]>(Api.list, { params });
}

/**
 * 查询数电发票额度信息详细
 * @param quotaId 额度ID
 * @returns 数电发票额度信息
 */
export function quotaManagementDetail(quotaId: ID) {
  return requestClient.get<QuotaManagement>(`${Api.root}/${quotaId}`);
}

/**
 * 新增数电发票额度信息
 * @param data 参数
 * @returns void
 */
export function quotaManagementAdd(data: Partial<QuotaManagement>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

/**
 * 修改数电发票额度信息
 * @param data 参数
 * @returns void
 */
export function quotaManagementUpdate(data: Partial<QuotaManagement>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

/**
 * 删除数电发票额度信息
 * @param quotaIds 额度ID数组
 * @returns void
 */
export function quotaManagementRemove(quotaIds: string[]) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${quotaIds}`);
}

/**
 * 导出数电发票额度信息
 * @param data 请求参数
 * @returns blob
 */
export function quotaManagementExport(data: Partial<QuotaManagement>) {
  return commonExport(Api.export, data);
}

/**
 * 发送验证码
 * @param data 请求参数
 * @returns void
 */
export function quotaManagementSendSms(data: LoginDpptParams) {
  return requestClient.putWithMsg<void>(Api.sendSms, data);
}

export function quotaManagementSendSmsRaw(data: LoginDpptParams) {
  return requestClient.put<{ code: number; data?: any; msg?: string }>(
    Api.sendSms,
    data,
    {
      errorMessageMode: 'none',
      isTransformResponse: false,
    },
  );
}

/**
 * 电子税局登录
 * @param data 请求参数
 * @returns void
 */
export function quotaManagementLoginDppt(data: LoginDpptParams) {
  return requestClient.putWithMsg<void>(Api.loginDppt, data);
}

export function quotaManagementLoginDpptRaw(data: LoginDpptParams) {
  return requestClient.put<{ code: number; data?: any; msg?: string }>(
    Api.loginDppt,
    data,
    {
      errorMessageMode: 'none',
      isTransformResponse: false,
    },
  );
}

/**
 * 获取人脸二维码
 * @param data 请求参数
 * @returns void
 */
export function quotaManagementGetFaceImg(data: GetFaceImgParams) {
  return requestClient.putWithMsg<void>(Api.getFaceImg, data);
}

export function quotaManagementGetFaceImgRaw(data: GetFaceImgParams) {
  return requestClient.put<{ code: number; data?: any; msg?: string }>(
    Api.getFaceImg,
    data,
    {
      errorMessageMode: 'none',
      isTransformResponse: false,
    },
  );
}

/**
 * 获取人脸认证状态
 * @param data 请求参数
 * @returns void
 */
export function quotaManagementGetFaceState(data: GetFaceStateParams) {
  return requestClient.putWithMsg<void>(Api.getFaceState, data);
}

export function quotaManagementGetFaceStateRaw(data: GetFaceStateParams) {
  return requestClient.put<{ code: number; data?: any; msg?: string }>(
    Api.getFaceState,
    data,
    {
      errorMessageMode: 'none',
      isTransformResponse: false,
    },
  );
}

/**
 * 额度更新
 * @param data 请求参数
 * @returns void
 */
export function quotaManagementQuotaUpdate(data: QuotaUpdateParams) {
  return requestClient.putWithMsg<void>(Api.quotaUpdate, data);
}
