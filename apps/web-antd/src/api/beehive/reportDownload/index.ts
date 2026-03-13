import type { RequestResponse } from '@vben/request';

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
  return requestClient.post<RequestResponse<Blob>>(Api.BatchDownloadXml, null, {
    params,
    isReturnNativeResponse: true,
    responseType: 'blob',
    timeout: 0,
  });
}

/**
 * 批量下载Excel报文
 */
export function batchDownloadExcelReports(
  params: ReportDownload.ReportDownloadParams,
) {
  return requestClient.post<RequestResponse<Blob>>(
    Api.BatchDownloadExcel,
    null,
    {
      params,
      isReturnNativeResponse: true,
      responseType: 'blob',
      timeout: 0,
    },
  );
}
