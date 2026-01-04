export interface SqlId {
  sqlId?: number | string;
  sqlShortName: string;
  sqlDesc: string;
  sqlSelectInit: string;
  sqlSelectDetail: string;
  sqlBody: string;
  sqlGroupInit?: string;
  sqlDetailId?: string;
  sqlSubject: string;
  sqlUseage: string;
  outDsName?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
  remark?: string;
}

export interface SqlIdQuery {
  pageNum?: number;
  pageSize?: number;
  sqlId?: string;
  sqlShortName?: string;
  sqlSubject?: string;
}
