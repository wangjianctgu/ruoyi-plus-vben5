import type { ID, PageQuery } from '#/api/common';

export interface LqWebservice {
  webserviceId?: ID;
  serviceId?: string;
  serviceName?: string;
  serviceDes?: string;
  serviceRequestParams?: string;
  serviceResponseSuccess?: string;
  serviceResponseFail?: string;
  logicId?: string;
  websiteId?: ID;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

export interface LqWebserviceQuery extends PageQuery {
  webserviceId?: ID;
  serviceId?: string;
  serviceName?: string;
  serviceDes?: string;
  serviceRequestParams?: string;
  serviceResponseSuccess?: string;
  serviceResponseFail?: string;
  logicId?: string;
  websiteId?: ID;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}
