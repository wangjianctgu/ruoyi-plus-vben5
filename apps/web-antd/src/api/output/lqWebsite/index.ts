import type { ID, IDS, PageResult } from '#/api/common';
import type { LqWebsite, LqWebsiteQuery } from './model';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  root = '/output/lqWebsite',
  list = '/output/lqWebsite/list',
  export = '/output/lqWebsite/export',
}

export function lqWebsiteList(params?: LqWebsiteQuery) {
  return requestClient.get<PageResult<LqWebsite>>(Api.list, { params });
}

export function lqWebsiteDetail(websiteId: ID) {
  return requestClient.get<LqWebsite>(`${Api.root}/${websiteId}`);
}

export function lqWebsiteAdd(data: Partial<LqWebsite>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

export function lqWebsiteUpdate(data: Partial<LqWebsite>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

export function lqWebsiteRemove(websiteIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${websiteIds}`);
}

export function lqWebsiteExport(data: Partial<LqWebsiteQuery>) {
  return commonExport(Api.export, data);
}
