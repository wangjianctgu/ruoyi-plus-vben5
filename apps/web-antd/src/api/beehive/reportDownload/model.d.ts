export namespace ReportDownload {
  export interface ReportDownloadRecord {
    reportNo: string;
    reportName: string;
    instNo: string;
    deptName: string;
    reportFreqence: string;
    dataDate: string;
    reportSetNo: string;
    reportSetName: string;
    inputStatus: string;
    // Add other fields as necessary from the response
  }

  export interface ReportDownloadParams {
    pageNum?: number;
    pageSize?: number;
    ssId?: string;
    reportSetNo?: string;
    dataDate?: string;
    reportIds?: string;
    bankId4GF?: string; // instNo
    [key: string]: any;
  }
}
