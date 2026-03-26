import type { ID, PageQuery } from '#/api/common';
import type { LqWebservice } from '#/api/output/lqWebservice/model';

export interface LqWebsite {
  websiteId?: ID;
  baseUrl?: string;
  serviceProviderPriority?: string;
  serviceProviderName?: string;
  accessToken?: string;
  dataDatetime?: string;
  expiresin?: number;
  appKey?: string;
  appSecret?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
  outputLqWebserviceList?: LqWebservice[];
}

export interface LqWebsiteQuery extends PageQuery {
  websiteId?: ID;
  baseUrl?: string;
  serviceProviderPriority?: string;
  serviceProviderName?: string;
  accessToken?: string;
  dataDatetime?: string;
  expiresin?: number;
  appKey?: string;
  appSecret?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}
