import { requestClient } from '#/api/request';

enum Api {
  queryList = '/owl/ftpServer/queryList',
}

export interface FtpServer {
  ftpServerId: string;
  ftpServerName?: string;
  ftpHost?: string;
  ftpPort?: number;
  ftpUsername?: string;
  ftpPassword?: string;
  ftpPath?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

/**
 * 查询FTP服务器列表
 * @returns FTP服务器列表
 */
export function queryListFtpServer() {
  return requestClient.get<FtpServer[]>(Api.queryList);
}
