import type { CreateCollectTaskBo } from '#/api/input/collectTask/model';
import type {
  InputCustomsPayment,
  InputCustomsPaymentAccountBo,
  InputCustomsPaymentCheckBo,
  InputCustomsPaymentItem,
  InputCustomsPaymentQuery,
} from '#/api/input/customsPayment/model';

import { commonExport, ContentTypeEnum } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  root = '/input/customs/payment',
}

/**
 * 分页查询海关缴款书记录
 */
export function customsPaymentList(params?: InputCustomsPaymentQuery) {
  return requestClient.get<InputCustomsPayment[]>(`${Api.root}/list`, {
    params,
  });
}

/**
 * 导出海关缴款书记录
 */
export function exportCustomsPayment(params?: InputCustomsPaymentQuery) {
  return commonExport(`${Api.root}/export`, params ?? {});
}

/**
 * 获取海关缴款书详情
 */
export function getCustomsPaymentDetail(id: string) {
  return requestClient.get<InputCustomsPayment>(`${Api.root}/${id}`);
}

/**
 * 获取海关缴款书货物明细
 */
export function customsPaymentItems(customsPaymentNo: string) {
  return requestClient.get<InputCustomsPaymentItem[]>(
    `${Api.root}/${customsPaymentNo}/items`,
  );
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
export function customsPaymentCheck(data: InputCustomsPaymentCheckBo) {
  const { bdklx, bdkyy, gxlxDm, ids } = data;
  return requestClient.postWithMsg<void>(`${Api.root}/check`, ids, {
    params: { bdklx, bdkyy, gxlxDm },
  });
}

export function customsPaymentAccount(data: InputCustomsPaymentAccountBo) {
  const { ids, rzsj, rzyt } = data;
  return requestClient.postWithMsg<void>(`${Api.root}/account`, ids, {
    params: { rzsj, rzyt },
  });
}

/**
 * 海关缴款书勾选导入
 */
export function customsPaymentImportCheck(file: File) {
  const formData = new FormData();
  formData.append('file', file);
  return requestClient.postWithMsg<void>(`${Api.root}/import-check`, formData, {
    headers: { 'Content-Type': ContentTypeEnum.FORM_DATA },
  });
}

/**
 * 海关缴款书入账导入
 */
export function customsPaymentImportAccount(file: File) {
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
