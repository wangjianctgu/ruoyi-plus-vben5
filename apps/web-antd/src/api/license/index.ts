import { requestClient } from '#/api/request';

enum Api {
  generate = '/license/generate',
  getInfo = '/license/getInfo',
}

export interface LicenseCheckModel {
  cpuSerial?: string;
  ipAddress?: string[];
  macAddress?: string[];
  mainBoardSerial?: string;
}

export interface LicenseCreatorParam {
  consumerAmount: number;
  consumerType: string;
  description: string;
  expiryTime: string;
  issuedTime: string;
  keyPass: string;
  licenseCheckModel: LicenseCheckModel;
  licensePath: string;
  privateAlias: string;
  privateKeysStorePath: string;
  storePass: string;
  subject: string;
}

export function getOsInfo() {
  return requestClient.get<LicenseCheckModel>(Api.getInfo);
}

export function generateLicense(data: LicenseCreatorParam) {
  return requestClient.postWithMsg<void>(Api.generate, data);
}

