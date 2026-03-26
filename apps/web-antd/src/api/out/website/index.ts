import type { ID, IDS, PageResult } from '#/api/common';
import type { Website, WebsiteQuery } from './model';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  root = '/system/website',
  list = '/system/website/list',
  export = '/system/website/export',
}

export function websiteList(params?: WebsiteQuery) {
  return requestClient.get<PageResult<Website>>(Api.list, { params });
}

export function websiteDetail(twId: ID) {
  return requestClient.get<Website>(`${Api.root}/${twId}`);
}

export function websiteAdd(data: Partial<Website>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

export function websiteUpdate(data: Partial<Website>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

export function websiteRemove(twIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${twIds}`);
}

export function websiteExport(data: Partial<WebsiteQuery>) {
  return commonExport(Api.export, data);
}
