import type { ID, PageQuery } from '#/api/common';

export interface LqInterfaceLog {
  logId?: ID;
  reqserialno?: string;
  pordName?: string;
  pordMethod?: string;
  requestMessage?: string;
  returnMessage?: string;
  operationDate?: string;
  remark?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

export interface LqInterfaceLogQuery extends PageQuery {
  logId?: ID;
  reqserialno?: string;
  pordName?: string;
  pordMethod?: string;
  requestMessage?: string;
  returnMessage?: string;
  operationDate?: string;
  remark?: string;
}
