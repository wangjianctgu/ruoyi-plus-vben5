import type { InputRedInvoiceAudit } from './model';

import type { PageQuery } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  export = '/input/hzqrd/export',
  list = '/input/hzqrd/list',
  redCheckAgree = '/input/redInvoice/audit/redCheckAgree',
  redCheckRefuse = '/input/redInvoice/audit/redCheckRefuse',
}

export function listAudit(params?: PageQuery & Partial<InputRedInvoiceAudit>) {
  // 默认添加disDataFrom='2'的筛选条件
  return requestClient.get<InputRedInvoiceAudit[]>(Api.list, {
    params: { disDataFrom: '2', ...params },
  });
}

export function auditExport(data: Partial<InputRedInvoiceAudit>) {
  // 导出时也添加disDataFrom='2'的筛选条件
  return commonExport(Api.export, { disDataFrom: '2', ...data });
}

// 红冲审核
export function redCheckAgree(uuid: string) {
  return requestClient.putWithMsg<void>(`${Api.redCheckAgree}/${uuid}`);
}

// 红冲打回
export function redCheckRefuse(data: { uuids: string[]; checkReason: string }) {
  return requestClient.putWithMsg<void>(Api.redCheckRefuse, data);
}

// 导出hzqrd相关接口
export * from './hzqrd';
