import type { ID, IDS, PageResult } from '#/api/common';
import type { LqInterfaceLog, LqInterfaceLogQuery } from './model';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  root = '/output/lqInterface',
  list = '/output/lqInterface/list',
  export = '/output/lqInterface/export',
}

export function lqInterfaceList(params?: LqInterfaceLogQuery) {
  return requestClient.get<PageResult<LqInterfaceLog>>(Api.list, { params });
}

export function lqInterfaceDetail(logId: ID) {
  return requestClient.get<LqInterfaceLog>(`${Api.root}/${logId}`);
}

export function lqInterfaceAdd(data: Partial<LqInterfaceLog>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

export function lqInterfaceUpdate(data: Partial<LqInterfaceLog>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

export function lqInterfaceRemove(logIds: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${logIds}`);
}

export function lqInterfaceExport(data: Partial<LqInterfaceLogQuery>) {
  return commonExport(Api.export, data);
}
