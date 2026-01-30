import type { PageQuery } from '#/api/common';

export interface FilePath {
  filePathId?: string;
  realFilePath?: string;
  filePathDesc?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

export type FilePathPageParams = PageQuery & {
  filePathId?: string;
  realFilePath?: string;
  filePathDesc?: string;
};