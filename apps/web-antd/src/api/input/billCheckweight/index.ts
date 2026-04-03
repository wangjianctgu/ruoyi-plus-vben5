import type { IDS, PageQuery, PageResult } from '#/api/common';
import type {
  ApiResponse,
  InputBillCheckweight,
  InputBillCheckweightImportResult,
} from '#/api/input/billCheckweight/model';

import { commonExport, ContentTypeEnum } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  root = '/input/bill-checkweight',
}

export function billCheckweightList(params?: PageQuery) {
  return requestClient.get<PageResult<InputBillCheckweight>>(
    `${Api.root}/list`,
    {
      params,
    },
  );
}

export function billCheckweightInfo(id: string) {
  return requestClient.get<InputBillCheckweight>(`${Api.root}/${id}`);
}

export function billCheckweightExport(data?: Record<string, any>) {
  return commonExport(`${Api.root}/export`, data ?? {});
}

export function billCheckweightRemove(ids: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${ids}`);
}

export function billCheckweightImportData(file: File) {
  const formData = new FormData();
  formData.append('file', file);
  return requestClient.post<ApiResponse<InputBillCheckweightImportResult>>(
    `${Api.root}/importData`,
    formData,
    {
      errorMessageMode: 'none',
      headers: {
        'Content-Type': ContentTypeEnum.FORM_DATA,
      },
      isTransformResponse: false,
    },
  );
}

export function billCheckweightImportTemplate() {
  return requestClient.post<Blob>(
    `${Api.root}/importTemplate`,
    {},
    {
      isTransformResponse: false,
      responseType: 'blob',
    },
  );
}
