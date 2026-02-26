import type { PageQuery } from '#/api/common';

export interface Files {
  ofId?: number;
  fileName?: string;
  originalName?: string;
  fileSuffix?: string;
  url?: string;
  filePathId?: string;
  fileSize?: number | string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

export type FilesPageParams = PageQuery & {
  fileName?: string;
  filePathId?: string;
  fileSuffix?: string;
};
