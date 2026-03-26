import type { ID, IDS, PageResult } from '#/api/common';
import type { LqQuota, LqQuotaQuery } from './model';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  root = '/output/lqQuota',
  list = '/output/lqQuota/list',
  export = '/output/lqQuota/export',
  syncEdxx = '/output/lqQuota/syncEdxx',
  downloadEdxx = '/output/lqQuota/downloadEdxx',
}

export function lqQuotaList(params?: LqQuotaQuery) {
  return requestClient.get<PageResult<LqQuota>>(Api.list, { params });
}

export function lqQuotaDetail(quotaId: ID) {
  return requestClient.get<LqQuota>(`${Api.root}/${quotaId}`);
}

export function lqQuotaAdd(data: Partial<LqQuota>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

export function lqQuotaUpdate(data: Partial<LqQuota>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

export function lqQuotaRemove(quotaIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${quotaIds}`);
}

export function lqQuotaExport(data: Partial<LqQuotaQuery>) {
  return commonExport(Api.export, data);
}

export function lqQuotaSyncEdxx(quotaId: ID) {
  return requestClient.postWithMsg<void>(`${Api.syncEdxx}/${quotaId}`);
}

export function lqQuotaDownloadEdxx(quotaId: ID, sqed: string) {
  return requestClient.postWithMsg<void>(`${Api.downloadEdxx}/${quotaId}/${sqed}`);
}
