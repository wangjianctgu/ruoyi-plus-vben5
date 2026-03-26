import type { ID, PageQuery } from '#/api/common';
import type { Webservice } from '../webservice/model';

/**
 * Web 站点信息
 */
export interface Website {
  twId?: ID;
  baseUrl?: string;
  serviceProviderPriority?: string;
  serviceProviderName?: string;
  accessToken?: string;
  dataDatetime?: string;
  expiresin?: number;
  appKey?: string;
  appSecret?: string;
  thirdWebserviceList?: Webservice[];
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

/**
 * Web 站点查询参数
 */
export interface WebsiteQuery extends PageQuery {
  twId?: ID;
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
