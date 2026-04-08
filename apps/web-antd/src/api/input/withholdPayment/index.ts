import type { CreateCollectTaskBo } from '#/api/input/collectTask/model';
import type {
  InputWithholdingPayment,
  InputWithholdingPaymentAccountBo,
  InputWithholdingPaymentCheckBo,
  InputWithholdingPaymentQuery,
} from '#/api/input/withholdPayment/model';

import { ContentTypeEnum } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  root = '/input/withhold/payment',
}

/**
 * 分页查询代扣代缴台账
 */
export function withholdPaymentList(params?: InputWithholdingPaymentQuery) {
  return requestClient.get<InputWithholdingPayment[]>(`${Api.root}/list`, {
    params,
  });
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
export function withholdPaymentCheck(data: InputWithholdingPaymentCheckBo) {
  const { bdklx, bdkyy, gxlxDm, ids } = data;
  return requestClient.postWithMsg<void>(`${Api.root}/check`, ids, {
    params: { bdklx, bdkyy, gxlxDm },
  });
}

export function withholdPaymentAccount(data: InputWithholdingPaymentAccountBo) {
  const { ids, rzsj, rzyt } = data;
  return requestClient.postWithMsg<void>(`${Api.root}/account`, ids, {
    params: { rzsj, rzyt },
  });
}

/**
 * 代扣代缴勾选导入
 */
export function withholdPaymentImportCheck(file: File) {
  const formData = new FormData();
  formData.append('file', file);
  return requestClient.postWithMsg<void>(`${Api.root}/import-check`, formData, {
    headers: { 'Content-Type': ContentTypeEnum.FORM_DATA },
  });
}

/**
 * 代扣代缴入账导入
 */
export function withholdPaymentImportAccount(file: File) {
  const formData = new FormData();
  formData.append('file', file);
  return requestClient.postWithMsg<void>(
    `${Api.root}/import-account`,
    formData,
    {
      headers: { 'Content-Type': ContentTypeEnum.FORM_DATA },
    },
  );
}
