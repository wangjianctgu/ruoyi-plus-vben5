export namespace ReportUser {
  export interface UserRecord {
    bruId: number | string;
    legalInstNo: string;
    legalInstName: string;
    instNo: string;
    instName: string;
    reportNo: string;
    reportName: string;
    fitechFiller?: string;
    fitechChecker?: string;
    fitechPrincipal?: string;
    remark?: string;
    createBy?: string;
    createTime?: string;
    updateBy?: string;
    updateTime?: string;
  }

  export interface QueryParams {
    pageNum?: number;
    pageSize?: number;
    legalInstNo?: string;
    legalInstName?: string;
    instNo?: string;
    instName?: string;
    reportNo?: string;
    reportName?: string;
    fitechFiller?: string;
    fitechChecker?: string;
    fitechPrincipal?: string;
  }
}
