import type { PageQuery } from '#/api/common';

export interface Files {
  ofId?: number;
  fileName?: string;
  originalName?: string;
  fileSuffix?: string;
  url?: string;
  filePathId?: string;
  fileSize?: number;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

export type FilesPageParams = PageQuery & {
  filePathId?: string;
  fileName?: string;
  fileSuffix?: string;
};