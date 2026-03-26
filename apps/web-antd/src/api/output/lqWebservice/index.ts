import type { ID, IDS, PageResult } from '#/api/common';
import type { LqWebservice, LqWebserviceQuery } from './model';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  root = '/output/lqWebservice',
  list = '/output/lqWebservice/list',
  export = '/output/lqWebservice/export',
}

export function lqWebserviceList(params?: LqWebserviceQuery) {
  return requestClient.get<PageResult<LqWebservice>>(Api.list, { params });
}

export function lqWebserviceDetail(webserviceId: ID) {
  return requestClient.get<LqWebservice>(`${Api.root}/${webserviceId}`);
}

export function lqWebserviceAdd(data: Partial<LqWebservice>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

export function lqWebserviceUpdate(data: Partial<LqWebservice>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

export function lqWebserviceRemove(webserviceIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${webserviceIds}`);
}

export function lqWebserviceExport(data: Partial<LqWebserviceQuery>) {
  return commonExport(Api.export, data);
}
