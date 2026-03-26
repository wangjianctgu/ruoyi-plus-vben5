import type { ID, PageQuery } from '#/api/common';

/**
 * Webservice 服务信息
 */
export interface Webservice {
  twsId?: ID;
  serviceId?: string;
  serviceName?: string;
  serviceDes?: string;
  serviceRequestParams?: string;
  serviceResponseSuccess?: string;
  serviceResponseFail?: string;
  twId?: ID;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

/**
 * Webservice 查询参数
 */
export interface WebserviceQuery extends PageQuery {
  twsId?: ID;
  serviceId?: string;
  serviceName?: string;
  serviceDes?: string;
  serviceRequestParams?: string;
  serviceResponseSuccess?: string;
  serviceResponseFail?: string;
  twId?: ID;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}
