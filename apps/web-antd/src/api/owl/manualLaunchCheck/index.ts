import { requestClient } from '#/api/request';

enum Api {
  manualLaunchCheck = '/owl/job/manualLaunchCheck',
}

/**
 * 手动启动检查
 * @param data 参数
 * @returns void
 */
export function manualLaunchCheck(data: {
  dataDate?: string;
  jobIds: string[];
}) {
  return requestClient.postWithMsg<void>(Api.manualLaunchCheck, data);
}