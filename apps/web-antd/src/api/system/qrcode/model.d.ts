/**
 * @description: QRCode interface
 */

/**
 * 二维码生成响应
 */
export interface QrcodeGenerateResponse {
  /** Base64 编码的二维码图片 */
  image: string;
  /** 二维码宽度 */
  width: number;
  /** 二维码高度 */
  height: number;
  /** 内容大小（字节） */
  contentSize?: number;
  /** 文件名 */
  fileName?: string;
  /** 文件大小（字节） */
  fileSize?: number;
}

/**
 * 文本二维码生成请求参数
 */
export interface QrcodeTextRequest {
  /** 文本内容 */
  content: string;
  /** 宽度 */
  width: number;
  /** 高度 */
  height: number;
}

/**
 * 下载二维码请求参数
 */
export interface QrcodeDownloadRequest {
  /** 内容 */
  content: string;
  /** 宽度 */
  width: number;
  /** 高度 */
  height: number;
}
