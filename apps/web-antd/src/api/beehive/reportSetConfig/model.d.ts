export namespace ReportSetConfig {
  export interface ConfigRecord {
    brscId: number | string;
    legalInstNo: string;
    legalInstName: string;
    legalPersonCode?: string;
    instNo: string;
    instName: string;
    fitechRangeName: string;
    reportSetNo: string;
    reportSetName: string;
    reportNo: string;
    reportName: string;
    reportFreqence: string;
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
    fitechRangeName?: string;
    reportSetNo?: string;
    reportSetName?: string;
    reportNo?: string;
    reportName?: string;
    reportFreqence?: string;
    reportFreqenceList?: string[];
  }
}
