export interface SummaryType {
  summaryTypeId: string;
  summaryTypeName: string;
  ssId?: string;
  lastModifyDate?: string;
  createTime?: string;
  updateTime?: string;
  [key: string]: any;
}

export interface SummaryTypeQuery {
  pageNum?: number;
  pageSize?: number;
  summaryTypeId?: string;
  summaryTypeName?: string;
  ssId?: string;
}

export interface SubSystem {
  ssId: string;
  ssName: string;
  [key: string]: any;
}
