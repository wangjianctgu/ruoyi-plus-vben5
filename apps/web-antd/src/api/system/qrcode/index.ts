import type {
  QrcodeDownloadRequest,
  QrcodeGenerateResponse,
  QrcodeTextRequest,
} from './model';

import { ContentTypeEnum } from '#/api/helper';
import { requestClient } from '#/api/request';

enum Api {
  download = '/system/qrcode/download',
  generateFile = '/system/qrcode/generateFile',
  generateText = '/system/qrcode/generateText',
}

/**
 * 生成文本二维码
 * @param data 文本内容及尺寸参数
 * @returns 二维码信息
 */
export function generateTextQrcode(data: QrcodeTextRequest) {
  return requestClient.post<QrcodeGenerateResponse>(Api.generateText, data, {
    headers: { 'Content-Type': ContentTypeEnum.FORM_URLENCODED },
  });
}

/**
 * 生成文件二维码
 * @param formData 包含文件及尺寸参数的FormData
 * @returns 二维码信息
 */
export function generateFileQrcode(formData: FormData) {
  return requestClient.post<QrcodeGenerateResponse>(
    Api.generateFile,
    formData,
    {
      headers: { 'Content-Type': ContentTypeEnum.FORM_DATA },
      timeout: 30 * 1000,
    },
  );
}

/**
 * 下载二维码
 * @param params 下载参数
 * @returns blob
 */
export function downloadQrcode(params: QrcodeDownloadRequest) {
  return requestClient.get<Blob>(Api.download, {
    params,
    responseType: 'blob',
    timeout: 30 * 1000,
    isTransformResponse: false,
  });
}
