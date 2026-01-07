export namespace FitechRange {
  export interface RangeRecord {
    bfrId: number | string;
    legalInstNo: string;
    legalInstName: string;
    legalPersonCode: string;
    instNo: string;
    instName: string;
    fitechRangeName: string;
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
    legalPersonCode?: string;
    instNo?: string;
    instName?: string;
    fitechRangeName?: string;
  }
}
