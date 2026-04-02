import type { InputHzqrd } from './model';

import type { ID, IDS, PageQuery } from '#/api/common';

import { commonExport } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  export = '/input/redInvoice/hzqrd/export',
  list = '/input/redInvoice/hzqrd/list',
  root = '/input/redInvoice/hzqrd',
}

export function hzqrdList(params?: PageQuery & Partial<InputHzqrd>) {
  return requestClient.get<InputHzqrd[]>(Api.list, { params });
}

export function hzqrdExport(data: Partial<InputHzqrd>) {
  return commonExport(Api.export, data);
}

export function hzqrdInfo(uuid: ID) {
  return requestClient.get<InputHzqrd>(`${Api.root}/${uuid}`);
}

export function hzqrdAdd(data: Partial<InputHzqrd>) {
  return requestClient.postWithMsg<void>(Api.root, data);
}

export function hzqrdUpdate(data: Partial<InputHzqrd>) {
  return requestClient.putWithMsg<void>(Api.root, data);
}

export function hzqrdRemove(uuids: IDS) {
  return requestClient.deleteWithMsg<void>(`${Api.root}/${uuids}`);
}

export function hzqrdImportData(file: File) {
  const formData = new FormData();
  formData.append('file', file);
  return requestClient.postWithMsg<{ msg: string }>(
    `${Api.root}/importData`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    },
  );
}

export function hzqrdImportTemplate() {
  return requestClient.post(`${Api.root}/importTemplate`, {}, { responseType: 'blob' });
}