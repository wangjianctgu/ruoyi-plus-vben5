export namespace ReportInfo {
  export interface InfoRecord {
    reportId: string;
    reportAliasId?: string;
    excelRepId?: string;
    reportVersion?: string;
    crcyNm?: string;
    caliber?: string;
    reportType?: string;
    groupCount?: number;
    g1?: number;
    g2?: number;
    g3?: number;
    g4?: number;
    g5?: number;
    remark?: string;
    createBy?: string;
    createTime?: string;
    updateBy?: string;
    updateTime?: string;
  }

  export interface QueryParams {
    pageNum?: number;
    pageSize?: number;
    reportId?: string;
    reportAliasId?: string;
    caliber?: string;
    reportType?: string;
  }
}
