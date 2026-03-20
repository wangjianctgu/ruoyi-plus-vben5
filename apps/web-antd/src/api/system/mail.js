import request from '@/utils/request'

// 邮件发送
export function sendSimpleMessage(query) {
  return request({
    url: '/system/mail/sendSimpleMessage',
    method: 'get',
    params: query
  })
}
// 邮件附件发送
export function sendMessageWithAttachment(billId, gmfmc, gmfemail) {
  return request({
    url: '/system/mail/sendMessageWithAttachment/' + billId + '/' + gmfmc + '/' + gmfemail,
    method: 'get',
  })
}