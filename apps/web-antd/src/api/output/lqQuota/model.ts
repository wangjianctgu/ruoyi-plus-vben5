import type { ID, PageQuery } from '#/api/common';

export interface LqQuota {
  quotaId?: ID;
  nsrsbh?: string;
  jrdwptbh?: string;
  sydwptbh?: string;
  nlbm?: string;
  ylbm?: string;
  secretKey?: string;
  ptbh?: string;
  sjswjgdm?: string;
  entCode?: string;
  deptNo?: string;
  deptName?: string;
  fplysl?: number;
  fpyjbfb?: number | string;
  sxedxzed?: number | string;
  sxedyjbfb?: number | string;
  ztsxbz?: string;
  bysxed?: number | string;
  kysyed?: number | string;
  yxzed?: number | string;
  yxzwsyed?: number | string;
  sq?: string;
  syqjq?: string;
  syqjz?: string;
  yz?: string;
  remark?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

export interface LqQuotaQuery extends PageQuery {
  quotaId?: ID;
  nsrsbh?: string;
  jrdwptbh?: string;
  sydwptbh?: string;
  nlbm?: string;
  ylbm?: string;
  secretKey?: string;
  ptbh?: string;
  sjswjgdm?: string;
  entCode?: string;
  deptNo?: string;
  deptName?: string;
  fplysl?: number;
  fpyjbfb?: number | string;
  sxedxzed?: number | string;
  sxedyjbfb?: number | string;
  ztsxbz?: string;
  bysxed?: number | string;
  kysyed?: number | string;
  yxzed?: number | string;
  yxzwsyed?: number | string;
  sq?: string;
  syqjq?: string;
  syqjz?: string;
  yz?: string;
  remark?: string;
}
