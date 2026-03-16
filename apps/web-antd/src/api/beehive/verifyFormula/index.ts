import type { VerifyFormula } from './model';

import type { PageResult } from '#/api/common';

import { requestClient } from '#/api/request';

enum Api {
  list = '/beehive/report/verifyFormula/list',
}

/**
 * 分页查询校验规则
 */
export function listVerifyFormula(params?: VerifyFormula.QueryParams) {
  return requestClient.get<PageResult<VerifyFormula.FormulaRecord>>(Api.list, {
    params,
  });
}
