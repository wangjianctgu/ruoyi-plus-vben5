import request from '@/utils/request'

// 查询数电发票额度信息列表
export function listQuotaManagement(query) {
  return request({
    url: '/output/quotaManagement/list',
    method: 'get',
    params: query
  })
}

// 查询数电发票额度信息详细
export function getQuotaManagement(quotaId) {
  return request({
    url: '/output/quotaManagement/' + quotaId,
    method: 'get',
  })
}

// 新增数电发票额度信息
export function addQuotaManagement(data) {
  return request({
    url: '/output/quotaManagement',
    method: 'post',
    data: data
  })
}

// 修改数电发票额度信息
export function updateQuotaManagement(data) {
  return request({
    url: '/output/quotaManagement',
    method: 'put',
    data: data
  })
}

// 删除数电发票额度信息
export function delQuotaManagement(quotaId) {
  return request({
    url: '/output/quotaManagement/' + quotaId,
    method: 'delete'
  })
}


// 发送验证码
export function sendSms(sendSms) {
  return request({
    url: '/output/quotaManagement/sendSms',
    method: 'put',
    params: sendSms
  })
}

// 电子税局登录
export function loginDppt(loginDppt) {
  return request({
    url: '/output/quotaManagement/loginDppt',
    method: 'put',
    params: loginDppt
  })
}

// 获取人脸二维码
export function getFaceImg(getFaceImg) {
  return request({
    url: '/output/quotaManagement/getFaceImg',
    method: 'put',
    params: getFaceImg
  })
}

// 获取人脸认证状态
export function getFaceState(getFaceState) {
  return request({
    url: '/output/quotaManagement/getFaceState',
    method: 'put',
    params: getFaceState
  })
}

// 额度更新
export function quotaUpdate(quotaUpdate) {
  return request({
    url: '/output/quotaManagement/quotaUpdate',
    method: 'put',
    params: quotaUpdate
  })
}
