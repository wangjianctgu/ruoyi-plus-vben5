import type { InputEimsHzqrd } from './model';

import type { PageQuery } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  export = '/input/hzqrd/export',
  list = '/input/hzqrd/list',
}

export function listQuery(params?: PageQuery & Partial<InputEimsHzqrd>) {
  return requestClient.get<InputEimsHzqrd[]>(Api.list, { params });
}

export function queryExport(data: Partial<InputEimsHzqrd>) {
  return commonExport(Api.export, data);
}
