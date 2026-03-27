import type { ID, IDS, PageResult } from '#/api/common';
import type { Webservice, WebserviceQuery } from './model';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  root = '/out/webservice',
  list = '/out/webservice/list',
  export = '/out/webservice/export',
}

export function webserviceList(params?: WebserviceQuery) {
  return requestClient.get<PageResult<Webservice>>(Api.list, { params });
}

export function webserviceDetail(twsId: ID) {
  return requestClient.get<Webservice>(`${Api.root}/${twsId}`);
}

export function webserviceAdd(data: Partial<Webservice>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

export function webserviceUpdate(data: Partial<Webservice>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

export function webserviceRemove(twsIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${twsIds}`);
}

export function webserviceExport(data: Partial<WebserviceQuery>) {
  return commonExport(Api.export, data);
}
