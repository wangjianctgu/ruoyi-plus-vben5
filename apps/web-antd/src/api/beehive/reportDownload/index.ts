import type { ReportDownload } from './model';

import { requestClient } from '#/api/request';

enum Api {
  BatchDownloadExcel = '/beehive/reportDownload/batchDownloadExcel',
  BatchDownloadXml = '/beehive/reportDownload/batchDownloadXml',
  PageList = '/beehive/reportDownload/pageList',
}

/**
 * 分页查询报文生成下载列表
 */
export function getReportGenerationDownloadPageList(
  params: ReportDownload.ReportDownloadParams,
) {
  return requestClient.get<{
    rows: ReportDownload.ReportDownloadRecord[];
    total: number;
  }>(Api.PageList, { params });
}

/**
 * 批量下载XML报文
 * Note: Old project sent data as query params for this POST request.
 */
export function batchDownloadXmlReports(
  params: ReportDownload.ReportDownloadParams,
) {
  return requestClient.post(Api.BatchDownloadXml, null, {
    params,
    responseType: 'blob',
    // Vben5 request client might need specific handling to return the blob response directly or handling errors.
    // Usually responseType: 'blob' gets the blob.
  });
}

/**
 * 批量下载Excel报文
 */
export function batchDownloadExcelReports(
  params: ReportDownload.ReportDownloadParams,
) {
  return requestClient.post(Api.BatchDownloadExcel, null, {
    params,
    responseType: 'blob',
  });
}
