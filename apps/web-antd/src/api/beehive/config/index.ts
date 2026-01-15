import type { ConfigQuery, ConfigRecord } from './model';

import { requestClient } from '#/api/request';

/**
 * 查询参数列表
 * @param query
 */
export function listConfig(query: ConfigQuery) {
  return requestClient.get<any>('/beehive/config/list', { params: query });
}

/**
 * 查询参数详细
 * @param configId
 */
export function getConfig(configId: string | number) {
  return requestClient.get<ConfigRecord>(`/beehive/config/${configId}`);
}

/**
 * 根据参数键名查询参数值
 * @param configKey
 */
export function getConfigKey(configKey: string) {
  return requestClient.get<string>(`/beehive/config/configKey/${configKey}`);
}

/**
 * 新增参数配置
 * @param data
 */
export function addConfig(data: ConfigRecord) {
  return requestClient.post('/beehive/config', data);
}

/**
 * 修改参数配置
 * @param data
 */
export function updateConfig(data: ConfigRecord) {
  return requestClient.put('/beehive/config', data);
}

/**
 * 修改参数配置
 * @param key
 * @param value
 */
export function updateConfigByKey(key: string, value: string) {
  return requestClient.put('/beehive/config/updateByKey', {
    configKey: key,
    configValue: value,
  });
}

/**
 * 删除参数配置
 * @param configId
 */
export function delConfig(configId: string | number) {
  return requestClient.delete(`/beehive/config/${configId}`);
}

/**
 * 刷新参数缓存
 */
export function refreshCache() {
  return requestClient.delete('/beehive/config/refreshCache');
}

/**
 * 导出参数配置
 */
export function exportConfig(params: ConfigQuery) {
  return requestClient.get('/beehive/config/export', {
    params,
    responseType: 'blob',
  });
}
