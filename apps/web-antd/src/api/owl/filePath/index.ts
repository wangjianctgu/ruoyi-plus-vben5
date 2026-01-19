import { requestClient } from '#/api/request';

enum Api {
  queryList = '/owl/filePath/queryList',
}

export interface FilePath {
  filePathId: string;
  filePathDesc?: string;
  filePath?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

/**
 * 查询文件路径列表
 * @returns 文件路径列表
 */
export function queryListFilePath() {
  return requestClient.get<FilePath[]>(Api.queryList);
}
