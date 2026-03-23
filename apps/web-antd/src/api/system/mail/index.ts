/**
 * 邮件发送 API
 */
import { requestClient } from '#/api/request';

/**
 * 发送简单邮件
 */
export function sendSimpleMessage(data: { to: string; subject: string; content: string }) {
  return requestClient.post('/system/mail/sendSimpleMessage', data);
}

/**
 * 发送带附件的邮件（发票）
 */
export function sendMessageWithAttachment(billIds: string | string[], gmfmc: string, gmfemail: string) {
  const billIdsStr = Array.isArray(billIds) ? billIds.join(',') : billIds;
  return requestClient.post(`/system/mail/sendMessageWithAttachment/${billIdsStr}/${encodeURIComponent(gmfmc)}/${encodeURIComponent(gmfemail)}`);
}
