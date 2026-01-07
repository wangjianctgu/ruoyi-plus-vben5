export namespace ReportSetDetail {
  export interface DetailRecord {
    brsdId: number | string;
    reportSetNo: string;
    reportSetName?: string;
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
    reportSetNo?: string;
    reportNo?: string;
    reportName?: string;
    reportFreqence?: string;
  }
}
